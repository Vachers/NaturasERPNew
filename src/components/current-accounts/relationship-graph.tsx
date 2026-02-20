'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import {
  Network,
  Building2,
  Users,
  GitBranch,
  Shield,
  CreditCard,
  MapPin,
  ZoomIn,
  ZoomOut,
  Maximize,
  Settings,
  Download,
  RefreshCw,
  Search,
  Filter,
  Info,
  Eye,
  MoreHorizontal,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { CurrentAccount, CurrentAccountType, RiskLevel } from '@/types/current-accounts';
import { formatCurrency, formatAccountType } from '@/lib/current-accounts-utils';

// Import vis.js types and classes
import { DataSet, Network as VisNetwork } from 'vis-network/standalone';
import type { Node, Edge, Options, Data } from 'vis-network/standalone';

export interface AccountRelationship {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  type: RelationshipType;
  description?: string;
  strength?: number; // 0-1, affects edge thickness
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum RelationshipType {
  PARENT_COMPANY = 'ANA_SIRKET',
  SUBSIDIARY = 'BAGLI_SIRKET',
  SISTER_COMPANY = 'KARDES_SIRKET',
  GUARANTOR = 'KEFIL',
  GUARANTEED = 'KEFIL_OLUNAN',
  SUPPLIER = 'TEDARIKCI',
  CUSTOMER = 'MUSTERI',
  PARTNER = 'ORTAK',
  BRANCH = 'SUBE',
  REPRESENTATIVE = 'TEMSILCI',
  AGENT = 'ACENTE',
  DISTRIBUTOR = 'DISTRIBUTER',
}

interface RelationshipGraphProps {
  accounts: CurrentAccount[];
  relationships?: AccountRelationship[];
  focusAccountId?: string;
  height?: number;
  className?: string;
  onNodeClick?: (accountId: string) => void;
  onRelationshipClick?: (relationship: AccountRelationship) => void;
  onCountChange?: (count: number) => void;
}

interface NetworkNode extends Node {
  accountId: string;
  accountData: CurrentAccount;
}

interface NetworkEdge extends Edge {
  relationshipId: string;
  relationshipData: AccountRelationship;
}

// Mock relationships data - in real app, this would come from API
const MOCK_RELATIONSHIPS: AccountRelationship[] = [
  {
    id: '1',
    fromAccountId: 'acc-001',
    toAccountId: 'acc-002',
    type: RelationshipType.PARENT_COMPANY,
    description: 'Ana şirket ilişkisi',
    strength: 1,
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    fromAccountId: 'acc-001',
    toAccountId: 'acc-003',
    type: RelationshipType.SUBSIDIARY,
    description: 'Bağlı şirket',
    strength: 0.8,
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '3',
    fromAccountId: 'acc-002',
    toAccountId: 'acc-004',
    type: RelationshipType.GUARANTOR,
    description: 'Kefil ilişkisi',
    strength: 0.6,
    isActive: true,
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
];

const RELATIONSHIP_COLORS = {
  [RelationshipType.PARENT_COMPANY]: '#1f77b4',
  [RelationshipType.SUBSIDIARY]: '#ff7f0e',
  [RelationshipType.SISTER_COMPANY]: '#2ca02c',
  [RelationshipType.GUARANTOR]: '#d62728',
  [RelationshipType.GUARANTEED]: '#9467bd',
  [RelationshipType.SUPPLIER]: '#8c564b',
  [RelationshipType.CUSTOMER]: '#e377c2',
  [RelationshipType.PARTNER]: '#7f7f7f',
  [RelationshipType.BRANCH]: '#bcbd22',
  [RelationshipType.REPRESENTATIVE]: '#17becf',
  [RelationshipType.AGENT]: '#aec7e8',
  [RelationshipType.DISTRIBUTOR]: '#ffbb78',
};

const RELATIONSHIP_LABELS = {
  [RelationshipType.PARENT_COMPANY]: 'Ana Şirket',
  [RelationshipType.SUBSIDIARY]: 'Bağlı Şirket',
  [RelationshipType.SISTER_COMPANY]: 'Kardeş Şirket',
  [RelationshipType.GUARANTOR]: 'Kefil',
  [RelationshipType.GUARANTEED]: 'Kefil Olunan',
  [RelationshipType.SUPPLIER]: 'Tedarikçi',
  [RelationshipType.CUSTOMER]: 'Müşteri',
  [RelationshipType.PARTNER]: 'Ortak',
  [RelationshipType.BRANCH]: 'Şube',
  [RelationshipType.REPRESENTATIVE]: 'Temsilci',
  [RelationshipType.AGENT]: 'Acente',
  [RelationshipType.DISTRIBUTOR]: 'Distribütör',
};

function getNodeColor(account: CurrentAccount): string {
  switch (account.riskLevel) {
    case RiskLevel.LOW: return '#4caf50';
    case RiskLevel.MEDIUM: return '#ff9800';
    case RiskLevel.HIGH: return '#f44336';
    case RiskLevel.CRITICAL: return '#9c27b0';
    default: return '#2196f3';
  }
}

function getNodeShape(accountType: CurrentAccountType): string {
  switch (accountType) {
    case CurrentAccountType.CUSTOMER: return 'dot';
    case CurrentAccountType.SUPPLIER: return 'square';
    case CurrentAccountType.BANK: return 'triangle';
    case CurrentAccountType.EMPLOYEE: return 'star';
    case CurrentAccountType.BOTH: return 'diamond';
    default: return 'dot';
  }
}

export function RelationshipGraph({
  accounts,
  focusAccountId,
  height = 500,
  className,
  onNodeClick,
  onRelationshipClick,
  onCountChange,
}: RelationshipGraphProps) {
  
  // Use real API hook for relationships
  const {
    relationships,
    loading: relationshipsLoading,
    error: relationshipsError,
    addRelationship,
    removeRelationship,
    getAccountRelationships
  } = useRelationships(focusAccountId);

  // Notify parent about relationships count changes
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(relationships.length);
    }
  }, [relationships.length, onCountChange]);
  const networkRef = useRef<HTMLDivElement>(null);
  const networkInstance = useRef<VisNetwork | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState<CurrentAccount | null>(null);
  const [selectedRelationship, setSelectedRelationship] = useState<AccountRelationship | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Filters and options
  const [showLabels, setShowLabels] = useState(true);
  const [showInactiveRelationships, setShowInactiveRelationships] = useState(false);
  const [relationshipTypeFilter, setRelationshipTypeFilter] = useState<RelationshipType | 'all'>('all');
  const [minDepth, setMinDepth] = useState(1);
  const [maxDepth, setMaxDepth] = useState(3);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter accounts and relationships
  const filteredAccounts = React.useMemo(() => {
    let filtered = accounts;
    
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(acc => 
        acc.name.toLowerCase().includes(search) ||
        acc.code.toLowerCase().includes(search)
      );
    }
    
    return filtered;
  }, [accounts, searchTerm]);

  const filteredRelationships = React.useMemo(() => {
    let filtered = relationships;
    
    if (!showInactiveRelationships) {
      filtered = filtered.filter(rel => rel.isActive);
    }
    
    if (relationshipTypeFilter !== 'all') {
      filtered = filtered.filter(rel => rel.type === relationshipTypeFilter);
    }
    
    // Only include relationships between filtered accounts
    const accountIds = new Set(filteredAccounts.map(acc => acc.id));
    filtered = filtered.filter(rel => 
      accountIds.has(rel.fromAccountId) && accountIds.has(rel.toAccountId)
    );
    
    return filtered;
  }, [relationships, showInactiveRelationships, relationshipTypeFilter, filteredAccounts]);

  // Create network data
  const createNetworkData = useCallback((): Data => {
    const nodes: NetworkNode[] = filteredAccounts.map(account => ({
      id: account.id,
      accountId: account.id,
      accountData: account,
      label: showLabels ? account.name : '',
      title: `${account.name}\n${account.code}\n${formatCurrency(account.currentBalance)}`,
      color: {
        background: getNodeColor(account),
        border: account.id === focusAccountId ? '#000000' : getNodeColor(account),
        highlight: {
          background: getNodeColor(account),
          border: '#000000',
        },
      },
      borderWidth: account.id === focusAccountId ? 3 : 1,
      shape: getNodeShape(account.type),
      size: Math.max(20, Math.min(50, Math.abs(account.currentBalance) / 10000 + 20)),
      font: {
        size: 12,
        color: '#333333',
      },
    }));

    const edges: NetworkEdge[] = filteredRelationships.map(relationship => ({
      id: relationship.id,
      relationshipId: relationship.id,
      relationshipData: relationship,
      from: relationship.fromAccountId,
      to: relationship.toAccountId,
      label: showLabels ? RELATIONSHIP_LABELS[relationship.type] : '',
      title: `${RELATIONSHIP_LABELS[relationship.type]}\n${relationship.description || ''}`,
      color: {
        color: RELATIONSHIP_COLORS[relationship.type],
        highlight: RELATIONSHIP_COLORS[relationship.type],
      },
      width: (relationship.strength || 1) * 3,
      arrows: {
        to: {
          enabled: true,
          scaleFactor: 1,
        },
      },
      font: {
        size: 10,
        align: 'middle',
      },
      smooth: {
        enabled: true,
        type: 'continuous',
        roundness: 0.1,
      },
    }));

    return { nodes: new DataSet(nodes), edges: new DataSet(edges) };
  }, [filteredAccounts, filteredRelationships, showLabels, focusAccountId]);

  // Initialize network
  const initializeNetwork = useCallback(() => {
    if (!networkRef.current) return;

    const data = createNetworkData();
    
    const options: Options = {
      physics: {
        enabled: true,
        solver: 'forceAtlas2Based',
        forceAtlas2Based: {
          theta: 0.5,
          gravitationalConstant: -50,
          centralGravity: 0.01,
          springConstant: 0.08,
          springLength: 100,
          damping: 0.4,
        },
        stabilization: {
          enabled: true,
          iterations: 100,
          updateInterval: 10,
          onlyDynamicEdges: false,
          fit: true,
        },
      },
      layout: {
        improvedLayout: true,
        clusterThreshold: 150,
      },
      nodes: {
        borderWidth: 2,
        borderWidthSelected: 3,
        shadow: {
          enabled: true,
          color: 'rgba(0,0,0,0.2)',
          size: 5,
          x: 2,
          y: 2,
        },
        font: {
          size: 12,
          face: 'arial',
        },
      },
      edges: {
        shadow: {
          enabled: true,
          color: 'rgba(0,0,0,0.1)',
          size: 3,
          x: 1,
          y: 1,
        },
        font: {
          size: 10,
          face: 'arial',
        },
        smooth: {
          enabled: true,
          type: 'continuous',
          roundness: 0.1,
        },
      },
      interaction: {
        hover: true,
        selectConnectedEdges: true,
        tooltipDelay: 200,
      },
    };

    // Destroy existing network
    if (networkInstance.current) {
      networkInstance.current.destroy();
    }

    // Create new network
    networkInstance.current = new VisNetwork(networkRef.current, data, options);

    // Event handlers
    networkInstance.current.on('click', (event) => {
      const nodeId = event.nodes?.[0];
      const edgeId = event.edges?.[0];
      
      if (nodeId) {
        const account = filteredAccounts.find(acc => acc.id === nodeId);
        if (account) {
          setSelectedNode(account);
          onNodeClick?.(account.id);
        }
      } else if (edgeId) {
        const relationship = filteredRelationships.find(rel => rel.id === edgeId);
        if (relationship) {
          setSelectedRelationship(relationship);
          onRelationshipClick?.(relationship);
        }
      } else {
        setSelectedNode(null);
        setSelectedRelationship(null);
      }
    });

    networkInstance.current.on('hoverNode', (event) => {
      networkRef.current!.style.cursor = 'pointer';
    });

    networkInstance.current.on('blurNode', () => {
      networkRef.current!.style.cursor = 'default';
    });

    networkInstance.current.on('stabilizationProgress', (params) => {
      setIsLoading(true);
    });

    networkInstance.current.on('stabilizationIterationsDone', () => {
      setIsLoading(false);
      
      // Focus on specific account if provided
      if (focusAccountId) {
        networkInstance.current?.focus(focusAccountId, {
          scale: 1.2,
          animation: {
            duration: 1000,
            easingFunction: 'easeInOutQuad',
          },
        });
      }
    });

  }, [createNetworkData, filteredAccounts, filteredRelationships, focusAccountId, onNodeClick, onRelationshipClick]);

  // Initialize network on mount and data changes
  useEffect(() => {
    initializeNetwork();
    
    return () => {
      if (networkInstance.current) {
        networkInstance.current.destroy();
      }
    };
  }, [initializeNetwork]);

  const handleZoomIn = () => {
    networkInstance.current?.moveTo({ scale: (networkInstance.current.getScale() || 1) * 1.2 });
  };

  const handleZoomOut = () => {
    networkInstance.current?.moveTo({ scale: (networkInstance.current.getScale() || 1) * 0.8 });
  };

  const handleFit = () => {
    networkInstance.current?.fit({
      animation: {
        duration: 1000,
        easingFunction: 'easeInOutQuad',
      },
    });
  };

  const handleRefresh = () => {
    setIsLoading(true);
    initializeNetwork();
  };

  const handleExportImage = () => {
    if (!networkInstance.current) return;
    
    const canvas = networkRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'relationship-graph.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Network className="h-5 w-5" />
              <span>İlişki Haritası</span>
            </CardTitle>
            <CardDescription>
              Cari hesaplar arasındaki ilişkileri görselleştirin
            </CardDescription>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Hesap ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-8"
              />
            </div>
            
            {/* Filters */}
            <Select value={relationshipTypeFilter} onValueChange={(value) => setRelationshipTypeFilter(value as RelationshipType | 'all')}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="İlişki türü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm İlişkiler</SelectItem>
                {Object.entries(RELATIONSHIP_LABELS).map(([type, label]) => (
                  <SelectItem key={type} value={type}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {/* Controls */}
            <div className="flex items-center space-x-1">
              <Button variant="outline" size="sm" onClick={handleZoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleZoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleFit}>
                <Maximize className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Settings */}
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Grafik Ayarları</DialogTitle>
                  <DialogDescription>
                    İlişki haritası görünümünü özelleştirin
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Etiketleri Göster</Label>
                    <Switch
                      checked={showLabels}
                      onCheckedChange={setShowLabels}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Pasif İlişkileri Göster</Label>
                    <Switch
                      checked={showInactiveRelationships}
                      onCheckedChange={setShowInactiveRelationships}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Minimum Derinlik</Label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={minDepth}
                      onChange={(e) => setMinDepth(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Maksimum Derinlik</Label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={maxDepth}
                      onChange={(e) => setMaxDepth(parseInt(e.target.value) || 3)}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={handleExportImage}>
                    <Download className="h-4 w-4 mr-2" />
                    Görüntü Olarak İndir
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            {/* More options */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleExportImage}>
                  <Download className="h-4 w-4 mr-2" />
                  Görüntü Olarak İndir
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Info className="h-4 w-4 mr-2" />
                  Yardım
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="relative">
          {/* Network container */}
          <div 
            ref={networkRef} 
            style={{ height }}
            className="border rounded-lg bg-background"
          />
          
          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
              <div className="flex items-center space-x-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Grafik hazırlanıyor...</span>
              </div>
            </div>
          )}
          
          {/* Legend */}
          <div className="absolute top-4 left-4 bg-background/95 border rounded-lg p-3 space-y-2 max-w-xs">
            <h4 className="font-medium text-sm">Renk Kodları</h4>
            <div className="space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Düşük Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span>Orta Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>Yüksek Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span>Kritik Risk</span>
              </div>
            </div>
            
            <div className="mt-3">
              <h4 className="font-medium text-sm">Şekiller</h4>
              <div className="space-y-1 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                  <span>Müşteri</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-gray-400"></div>
                  <span>Tedarikçi</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[10px] border-l-transparent border-r-transparent border-b-gray-400"></div>
                  <span>Banka</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Statistics */}
          <div className="absolute top-4 right-4 bg-background/95 border rounded-lg p-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Hesaplar:</span>
                <span className="font-medium">{filteredAccounts.length}</span>
              </div>
              <div className="flex justify-between">
                <span>İlişkiler:</span>
                <span className="font-medium">{filteredRelationships.length}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Selected node/relationship info */}
        {(selectedNode || selectedRelationship) && (
          <div className="mt-4 p-4 border rounded-lg bg-muted/50">
            {selectedNode && (
              <div>
                <h4 className="font-medium mb-2 flex items-center space-x-2">
                  <Building2 className="h-4 w-4" />
                  <span>{selectedNode.name}</span>
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Kod:</span> {selectedNode.code}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tür:</span> {formatAccountType(selectedNode.type)}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Bakiye:</span> 
                    <span className={selectedNode.currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(selectedNode.currentBalance)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Risk:</span>
                    <Badge variant="outline" className="ml-1">
                      {selectedNode.riskLevel === RiskLevel.LOW && 'Düşük'}
                      {selectedNode.riskLevel === RiskLevel.MEDIUM && 'Orta'}
                      {selectedNode.riskLevel === RiskLevel.HIGH && 'Yüksek'}
                      {selectedNode.riskLevel === RiskLevel.CRITICAL && 'Kritik'}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
            
            {selectedRelationship && (
              <div>
                <h4 className="font-medium mb-2 flex items-center space-x-2">
                  <GitBranch className="h-4 w-4" />
                  <span>{RELATIONSHIP_LABELS[selectedRelationship.type]}</span>
                </h4>
                <div className="text-sm">
                  <p>{selectedRelationship.description}</p>
                  <div className="mt-2 flex items-center space-x-4">
                    <span className="text-muted-foreground">Güç:</span>
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary rounded-full h-2" 
                        style={{ width: `${(selectedRelationship.strength || 1) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs">{Math.round((selectedRelationship.strength || 1) * 100)}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Hook for managing relationships with real API calls
export function useRelationships(accountId?: string) {
  const [relationships, setRelationships] = useState<AccountRelationship[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Fetch all relationships or relationships for specific account
  useEffect(() => {
    const fetchRelationships = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let url = '/api/current-accounts/relationships';
        if (accountId) {
          url = `/api/current-accounts/${accountId}/relationships`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch relationships: ${response.status}`);
        }
        
        const responseData = await response.json();
        const items = Array.isArray(responseData) ? responseData : (responseData.data || []);
        
        // Transform API data to match our interface
        const transformedRelationships: AccountRelationship[] = items.map((item: any) => ({
          id: item.id,
          fromAccountId: item.fromAccountId,
          toAccountId: item.toAccountId,
          type: item.type as RelationshipType,
          description: item.description,
          strength: item.strength,
          isActive: item.isActive,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt),
        }));
        
        setRelationships(transformedRelationships);
      } catch (err) {
        console.error('Failed to fetch relationships:', err);
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
        setRelationships([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRelationships();
  }, [accountId]);
  
  const addRelationship = useCallback(async (relationship: Omit<AccountRelationship, 'id' | 'createdAt' | 'updatedAt'>) => {
    setLoading(true);
    try {
      const targetAccountId = accountId || relationship.fromAccountId;
      const response = await fetch(`/api/current-accounts/${targetAccountId}/relationships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(relationship),
      });

      if (!response.ok) {
        throw new Error(`Failed to add relationship: ${response.status}`);
      }

      const newRelationship = await response.json();
      const transformedRelationship: AccountRelationship = {
        id: newRelationship.id,
        fromAccountId: newRelationship.fromAccountId,
        toAccountId: newRelationship.toAccountId,
        type: newRelationship.type as RelationshipType,
        description: newRelationship.description,
        strength: newRelationship.strength,
        isActive: newRelationship.isActive,
        createdAt: new Date(newRelationship.createdAt),
        updatedAt: new Date(newRelationship.updatedAt),
      };
      
      setRelationships(prev => [...prev, transformedRelationship]);
      
      toast({
        title: 'Başarılı',
        description: 'İlişki eklendi.',
      });
      
      return transformedRelationship;
    } catch (error) {
      console.error('Failed to add relationship:', error);
      toast({
        title: 'Hata',
        description: 'İlişki eklenirken bir hata oluştu.',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  }, [accountId]);
  
  const removeRelationship = useCallback(async (relationshipId: string) => {
    setLoading(true);
    try {
      const targetAccountId = accountId || relationships.find(r => r.id === relationshipId)?.fromAccountId;
      if (!targetAccountId) {
        throw new Error('Account ID not found');
      }

      const response = await fetch(`/api/current-accounts/${targetAccountId}/relationships`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: relationshipId }),
      });

      if (!response.ok) {
        throw new Error(`Failed to remove relationship: ${response.status}`);
      }
      
      setRelationships(prev => prev.filter(rel => rel.id !== relationshipId));
      
      toast({
        title: 'Başarılı',
        description: 'İlişki kaldırıldı.',
      });
    } catch (error) {
      console.error('Failed to remove relationship:', error);
      toast({
        title: 'Hata',
        description: 'İlişki kaldırılırken bir hata oluştu.',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  }, [accountId, relationships]);
  
  const getAccountRelationships = useCallback((accountId: string) => {
    return relationships.filter(rel =>
      rel.fromAccountId === accountId || rel.toAccountId === accountId
    );
  }, [relationships]);
  
  return {
    relationships,
    loading,
    error,
    addRelationship,
    removeRelationship,
    getAccountRelationships,
  };
}