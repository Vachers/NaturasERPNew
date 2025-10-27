"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronRight, 
  ChevronDown, 
  Search, 
  Building2, 
  Users, 
  Briefcase,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  Plus,
  Minus,
  Eye,
  Edit
} from "lucide-react";
import { toast } from "sonner";

interface Department {
  id: string;
  code: string;
  name: string;
  description?: string;
  parentId?: string;
  managerId?: string;
  costCenter?: string;
  budget?: number;
  location?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Relations
  manager?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  parent?: Department;
  children: Department[];
  positions: {
    id: string;
    title: string;
    _count: { employees: number };
  }[];
  _count: {
    employees: number;
    positions: number;
    children: number;
  };
}

interface HierarchyNode extends Department {
  expanded: boolean;
  level: number;
}

const HierarchyPage = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [hierarchyNodes, setHierarchyNodes] = useState<HierarchyNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    totalDepartments: 0,
    totalEmployees: 0,
    totalPositions: 0,
    avgDepth: 0,
    rootDepartments: 0
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/personnel/departments?includeHierarchy=true');
      const result = await response.json();
      
      if (result.success) {
        setDepartments(result.data);
        buildHierarchy(result.data);
        calculateStats(result.data);
      } else {
        toast.error('Departman hiyerarşisi yüklenirken hata oluştu');
      }
    } catch (error) {
      toast.error('Departman hiyerarşisi yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const buildHierarchy = (depts: Department[]) => {
    // Build hierarchy tree
    const rootDepartments = depts.filter(d => !d.parentId);
    const hierarchyNodes: HierarchyNode[] = [];

    const addNodeWithChildren = (dept: Department, level: number = 0) => {
      const node: HierarchyNode = {
        ...dept,
        expanded: level < 2, // Auto-expand first 2 levels
        level
      };
      
      hierarchyNodes.push(node);
      
      // Add children recursively
      const children = depts.filter(d => d.parentId === dept.id);
      children.forEach(child => {
        addNodeWithChildren(child, level + 1);
      });
    };

    rootDepartments.forEach(dept => addNodeWithChildren(dept));
    setHierarchyNodes(hierarchyNodes);
  };

  const calculateStats = (depts: Department[]) => {
    const totalDepartments = depts.length;
    const totalEmployees = depts.reduce((sum, d) => sum + d._count.employees, 0);
    const totalPositions = depts.reduce((sum, d) => sum + d._count.positions, 0);
    const rootDepartments = depts.filter(d => !d.parentId).length;
    
    // Calculate average depth
    const getMaxDepth = (dept: Department, currentDepth = 1): number => {
      const children = depts.filter(d => d.parentId === dept.id);
      if (children.length === 0) return currentDepth;
      
      const childDepths = children.map(child => getMaxDepth(child, currentDepth + 1));
      return Math.max(...childDepths);
    };
    
    const depths = depts.filter(d => !d.parentId).map(d => getMaxDepth(d));
    const avgDepth = depths.length > 0 ? depths.reduce((sum, d) => sum + d, 0) / depths.length : 0;

    setStats({
      totalDepartments,
      totalEmployees,
      totalPositions,
      avgDepth: Math.round(avgDepth * 10) / 10,
      rootDepartments
    });
  };

  const toggleExpansion = (departmentId: string) => {
    setHierarchyNodes(nodes => 
      nodes.map(node => 
        node.id === departmentId 
          ? { ...node, expanded: !node.expanded }
          : node
      )
    );
  };

  const expandAll = () => {
    setHierarchyNodes(nodes => 
      nodes.map(node => ({ ...node, expanded: true }))
    );
  };

  const collapseAll = () => {
    setHierarchyNodes(nodes => 
      nodes.map(node => ({ ...node, expanded: node.level === 0 }))
    );
  };

  const getVisibleNodes = () => {
    const visibleNodes: HierarchyNode[] = [];
    
    const addVisibleNode = (node: HierarchyNode) => {
      // Check if matches search
      const matchesSearch = !searchTerm || 
        node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.code.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (matchesSearch) {
        visibleNodes.push(node);
      }
      
      // Add children if expanded and parent is visible
      if (node.expanded || matchesSearch) {
        const children = hierarchyNodes.filter(n => 
          n.level === node.level + 1 && 
          departments.find(d => d.id === n.id)?.parentId === node.id
        );
        
        children.forEach(child => addVisibleNode(child));
      }
    };

    hierarchyNodes.filter(n => n.level === 0).forEach(addVisibleNode);
    return visibleNodes;
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'Belirtilmemiş';
    return `₺${amount.toLocaleString()}`;
  };

  const getNodeStyle = (level: number) => ({
    paddingLeft: `${level * 24 + 16}px`,
    borderLeft: level > 0 ? '2px solid #e5e7eb' : 'none',
    marginLeft: level > 0 ? '12px' : '0'
  });

  const visibleNodes = getVisibleNodes();

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Departman Hiyerarşisi</h1>
          <p className="text-muted-foreground">Organizasyon yapısını görselleştirin ve yönetin</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={expandAll}>
            <Plus className="mr-2 h-4 w-4" />
            Tümünü Aç
          </Button>
          <Button variant="outline" onClick={collapseAll}>
            <Minus className="mr-2 h-4 w-4" />
            Tümünü Kapat
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Departman</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDepartments}</div>
            <p className="text-xs text-muted-foreground">
              {stats.rootDepartments} ana departman
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Çalışan</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmployees}</div>
            <p className="text-xs text-muted-foreground">
              Tüm departmanlarda
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Pozisyon</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPositions}</div>
            <p className="text-xs text-muted-foreground">
              Tanımlı pozisyon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Derinlik</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgDepth}</div>
            <p className="text-xs text-muted-foreground">
              Hiyerarşi seviyesi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Çalışan</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalDepartments > 0 ? Math.round(stats.totalEmployees / stats.totalDepartments) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Departman başına
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Controls */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Departman ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {visibleNodes.length} departman görüntüleniyor
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hierarchy Tree */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Organizasyon Şeması</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Yükleniyor...</div>
            ) : visibleNodes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Departman bulunamadı
              </div>
            ) : (
              <div className="space-y-1">
                {visibleNodes.map((node) => {
                  const hasChildren = hierarchyNodes.some(n => 
                    departments.find(d => d.id === n.id)?.parentId === node.id
                  );
                  
                  return (
                    <div
                      key={node.id}
                      className="relative"
                      style={getNodeStyle(node.level)}
                    >
                      <div
                        className={`
                          flex items-center justify-between p-3 rounded-lg border
                          hover:bg-muted/50 cursor-pointer transition-colors
                          ${selectedDepartment?.id === node.id ? 'bg-primary/10 border-primary' : ''}
                        `}
                        onClick={() => {
                          setSelectedDepartment(node);
                          setShowDetails(true);
                        }}
                      >
                        <div className="flex items-center space-x-3 flex-1">
                          {/* Expand/Collapse Button */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (hasChildren) {
                                toggleExpansion(node.id);
                              }
                            }}
                          >
                            {hasChildren ? (
                              node.expanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )
                            ) : (
                              <div className="h-4 w-4" />
                            )}
                          </Button>

                          {/* Department Info */}
                          <div className="flex items-center space-x-3 flex-1">
                            <Building2 className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{node.name}</div>
                              <div className="text-sm text-muted-foreground">{node.code}</div>
                            </div>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">
                                <Users className="h-3 w-3 mr-1" />
                                {node._count.employees}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                <Briefcase className="h-3 w-3 mr-1" />
                                {node._count.positions}
                              </Badge>
                              {!node.isActive && (
                                <Badge variant="destructive" className="text-xs">
                                  Pasif
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDepartment(node);
                              setShowDetails(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Department Details */}
        <Card>
          <CardHeader>
            <CardTitle>Departman Detayları</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDepartment ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{selectedDepartment.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedDepartment.code}</p>
                </div>

                {selectedDepartment.description && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Açıklama</label>
                    <p className="text-sm mt-1">{selectedDepartment.description}</p>
                  </div>
                )}

                {selectedDepartment.manager && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Departman Müdürü</label>
                    <div className="mt-1">
                      <p className="text-sm font-medium">
                        {selectedDepartment.manager.firstName} {selectedDepartment.manager.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {selectedDepartment.manager.email}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Çalışan Sayısı</label>
                    <p className="text-sm font-semibold">{selectedDepartment._count.employees}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Pozisyon Sayısı</label>
                    <p className="text-sm font-semibold">{selectedDepartment._count.positions}</p>
                  </div>
                </div>

                {selectedDepartment.costCenter && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Maliyet Merkezi</label>
                    <p className="text-sm">{selectedDepartment.costCenter}</p>
                  </div>
                )}

                {selectedDepartment.budget && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Bütçe</label>
                    <p className="text-sm font-semibold">{formatCurrency(selectedDepartment.budget)}</p>
                  </div>
                )}

                {selectedDepartment.location && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Lokasyon</label>
                    <p className="text-sm flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {selectedDepartment.location}
                    </p>
                  </div>
                )}

                {selectedDepartment.phone && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Telefon</label>
                    <p className="text-sm flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      {selectedDepartment.phone}
                    </p>
                  </div>
                )}

                {selectedDepartment.email && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">E-posta</label>
                    <p className="text-sm flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {selectedDepartment.email}
                    </p>
                  </div>
                )}

                {/* Positions in Department */}
                {selectedDepartment.positions.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Pozisyonlar</label>
                    <div className="mt-2 space-y-2">
                      {selectedDepartment.positions.map(position => (
                        <div key={position.id} className="flex justify-between items-center p-2 bg-muted/50 rounded">
                          <span className="text-sm">{position.title}</span>
                          <Badge variant="secondary" className="text-xs">
                            {position._count.employees} kişi
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Durum</label>
                  <div className="mt-1">
                    <Badge variant={selectedDepartment.isActive ? "default" : "secondary"}>
                      {selectedDepartment.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button className="w-full" size="sm">
                    <Edit className="h-4 w-4 mr-2" />
                    Departmanı Düzenle
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Bir departman seçin
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HierarchyPage;