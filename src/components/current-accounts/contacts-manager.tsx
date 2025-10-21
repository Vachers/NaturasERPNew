'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Edit,
  Trash2,
  MoreHorizontal,
  Star,
  StarOff,
  UserCheck,
  MessageSquare,
  Calendar,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';
import { formatDate } from '@/lib/current-accounts-utils';

export interface ContactInfo {
  id: string;
  accountId: string;
  firstName: string;
  lastName: string;
  title?: string;
  department?: string;
  role: ContactRole;
  isPrimary: boolean;
  isActive: boolean;
  
  // Contact Information
  email?: string;
  phone?: string;
  mobile?: string;
  extension?: string;
  
  // Address (if different from account)
  address?: string;
  city?: string;
  country?: string;
  
  // Additional Info
  birthday?: Date;
  notes?: string;
  tags?: string[];
  
  // Communication Preferences
  preferredContactMethod: ContactMethod;
  allowMarketing: boolean;
  language: string;
  
  // System Info
  createdBy: string;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
  lastContactDate?: Date;
  contactCount: number;
}

export enum ContactRole {
  PRIMARY = 'ANA_KISI',
  FINANCE = 'MUHASEBE',
  PURCHASING = 'SATIN_ALMA',
  SALES = 'SATIS',
  TECHNICAL = 'TEKNIK',
  MANAGEMENT = 'YONETIM',
  HR = 'INSAN_KAYNAKLARI',
  OTHER = 'DIGER',
}

export enum ContactMethod {
  EMAIL = 'EMAIL',
  PHONE = 'TELEFON',
  MOBILE = 'CEP_TELEFONU',
  POST = 'POSTA',
  WHATSAPP = 'WHATSAPP',
}

interface ContactsManagerProps {
  account: CurrentAccount;
  contacts?: ContactInfo[];
  onAdd?: (contact: Omit<ContactInfo, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate?: (contactId: string, updates: Partial<ContactInfo>) => void;
  onDelete?: (contactId: string) => void;
  onCountChange?: (count: number) => void;
  className?: string;
}

const MOCK_CONTACTS: ContactInfo[] = [
  {
    id: 'contact-1',
    accountId: 'acc-001',
    firstName: 'Ahmet',
    lastName: 'Yılmaz',
    title: 'Genel Müdür',
    department: 'Yönetim',
    role: ContactRole.PRIMARY,
    isPrimary: true,
    isActive: true,
    email: 'ahmet.yilmaz@abctekstil.com.tr',
    phone: '+90 216 555 0101',
    mobile: '+90 532 123 45 67',
    preferredContactMethod: ContactMethod.EMAIL,
    allowMarketing: true,
    language: 'tr',
    createdBy: 'user-1',
    createdByName: 'Mehmet Öztürk',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    lastContactDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    contactCount: 15,
    notes: 'Ana iletişim kişisi. Tüm önemli konularda kendisiyle görüşülmelidir.',
  },
  {
    id: 'contact-2',
    accountId: 'acc-001',
    firstName: 'Fatma',
    lastName: 'Kaya',
    title: 'Muhasebe Müdürü',
    department: 'Muhasebe',
    role: ContactRole.FINANCE,
    isPrimary: false,
    isActive: true,
    email: 'fatma.kaya@abctekstil.com.tr',
    phone: '+90 216 555 0102',
    mobile: '+90 534 987 65 43',
    preferredContactMethod: ContactMethod.PHONE,
    allowMarketing: false,
    language: 'tr',
    createdBy: 'user-2',
    createdByName: 'Ayşe Kaya',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    lastContactDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    contactCount: 8,
    notes: 'Fatura ve ödeme konularında iletişim kurulacak kişi.',
  },
];

const CONTACT_ROLE_LABELS = {
  [ContactRole.PRIMARY]: 'Ana Kişi',
  [ContactRole.FINANCE]: 'Muhasebe',
  [ContactRole.PURCHASING]: 'Satın Alma',
  [ContactRole.SALES]: 'Satış',
  [ContactRole.TECHNICAL]: 'Teknik',
  [ContactRole.MANAGEMENT]: 'Yönetim',
  [ContactRole.HR]: 'İnsan Kaynakları',
  [ContactRole.OTHER]: 'Diğer',
};

const CONTACT_METHOD_LABELS = {
  [ContactMethod.EMAIL]: 'E-posta',
  [ContactMethod.PHONE]: 'Telefon',
  [ContactMethod.MOBILE]: 'Cep Telefonu',
  [ContactMethod.POST]: 'Posta',
  [ContactMethod.WHATSAPP]: 'WhatsApp',
};

export default function ContactsManager({
  account,
  onAdd,
  onUpdate,
  onDelete,
  onCountChange,
  className,
}: ContactsManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<ContactRole | 'ALL'>('ALL');
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactInfo | null>(null);
  const { toast } = useToast();
  
  // Use real API hook
  const {
    contacts,
    loading,
    error,
    addContact,
    updateContact,
    deleteContact
  } = useContacts(account.id);

  // Notify parent about contacts count changes
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(contacts.length);
    }
  }, [contacts.length, onCountChange]);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    title: '',
    department: '',
    role: ContactRole.OTHER,
    email: '',
    phone: '',
    mobile: '',
    extension: '',
    preferredContactMethod: ContactMethod.EMAIL,
    allowMarketing: false,
    language: 'tr',
    notes: '',
    tags: '',
  });

  // Filter contacts
  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = !searchTerm || 
      `${contact.firstName} ${contact.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.department?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'ALL' || contact.role === roleFilter;
    const matchesActive = !showActiveOnly || contact.isActive;
    
    return matchesSearch && matchesRole && matchesActive;
  });

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      title: '',
      department: '',
      role: ContactRole.OTHER,
      email: '',
      phone: '',
      mobile: '',
      extension: '',
      preferredContactMethod: ContactMethod.EMAIL,
      allowMarketing: false,
      language: 'tr',
      notes: '',
      tags: '',
    });
    setEditingContact(null);
  };

  const handleSubmit = async () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast({
        title: 'Hata',
        description: 'Ad ve soyad alanları zorunludur.',
        variant: 'destructive',
      });
      return;
    }

    const contactData: Omit<ContactInfo, 'id' | 'createdAt' | 'updatedAt'> = {
      accountId: account.id,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      title: formData.title.trim() || undefined,
      department: formData.department.trim() || undefined,
      role: formData.role,
      isPrimary: contacts.length === 0, // First contact is primary
      isActive: true,
      email: formData.email.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      mobile: formData.mobile.trim() || undefined,
      extension: formData.extension.trim() || undefined,
      preferredContactMethod: formData.preferredContactMethod,
      allowMarketing: formData.allowMarketing,
      language: formData.language,
      notes: formData.notes.trim() || undefined,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
      createdBy: 'current-user',
      createdByName: 'Current User',
      contactCount: 0,
    };

    try {
      if (editingContact) {
        await updateContact(editingContact.id, contactData);
        // Call callback if provided
        if (onUpdate) {
          onUpdate(editingContact.id, contactData);
        }
        toast({
          title: 'Başarılı',
          description: 'Kişi bilgileri güncellendi.',
        });
      } else {
        await addContact(contactData);
        // Call callback if provided
        if (onAdd) {
          onAdd(contactData);
        }
        toast({
          title: 'Başarılı',
          description: 'Yeni kişi eklendi.',
        });
      }

      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'İşlem sırasında bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (contact: ContactInfo) => {
    setEditingContact(contact);
    setFormData({
      firstName: contact.firstName,
      lastName: contact.lastName,
      title: contact.title || '',
      department: contact.department || '',
      role: contact.role,
      email: contact.email || '',
      phone: contact.phone || '',
      mobile: contact.mobile || '',
      extension: contact.extension || '',
      preferredContactMethod: contact.preferredContactMethod,
      allowMarketing: contact.allowMarketing,
      language: contact.language,
      notes: contact.notes || '',
      tags: contact.tags?.join(', ') || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleTogglePrimary = async (contactId: string) => {
    try {
      // First set all contacts as non-primary
      for (const contact of contacts) {
        if (contact.isPrimary && contact.id !== contactId) {
          await updateContact(contact.id, { isPrimary: false });
        }
      }
      // Then set the selected contact as primary
      await updateContact(contactId, { isPrimary: true });
      
      // Call callback if provided
      if (onUpdate) {
        contacts.forEach(c => {
          if (c.isPrimary) {
            onUpdate(c.id, { isPrimary: false });
          }
        });
        onUpdate(contactId, { isPrimary: true });
      }
      
      toast({
        title: 'Başarılı',
        description: 'Ana kişi değiştirildi.',
      });
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Ana kişi değiştirilemedi.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (contact: ContactInfo) => {
    if (contact.isPrimary) {
      toast({
        title: 'Hata',
        description: 'Ana kişi silinemez. Önce başka birini ana kişi yapın.',
        variant: 'destructive',
      });
      return;
    }

    if (window.confirm(`${contact.firstName} ${contact.lastName} kişisini silmek istediğinize emin misiniz?`)) {
      try {
        await deleteContact(contact.id);
        // Call callback if provided
        if (onDelete) {
          onDelete(contact.id);
        }
        
        toast({
          title: 'Başarılı',
          description: 'Kişi başarıyla silindi.',
        });
      } catch (error) {
        toast({
          title: 'Hata',
          description: 'Kişi silinirken bir hata oluştu.',
          variant: 'destructive',
        });
      }
    }
  };

  const ContactCard = ({ contact }: { contact: ContactInfo }) => {
    const initials = `${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`;
    
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium">
                    {contact.firstName} {contact.lastName}
                  </h4>
                  {contact.isPrimary && (
                    <Badge variant="default">Ana Kişi</Badge>
                  )}
                  {!contact.isActive && (
                    <Badge variant="destructive">Pasif</Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  {contact.title && (
                    <span className="text-sm text-muted-foreground">{contact.title}</span>
                  )}
                  <Badge variant="outline">
                    {CONTACT_ROLE_LABELS[contact.role]}
                  </Badge>
                </div>
                {contact.department && (
                  <div className="text-sm text-muted-foreground mt-1">
                    <Briefcase className="h-3 w-3 inline mr-1" />
                    {contact.department}
                  </div>
                )}
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleEdit(contact)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Düzenle
                </DropdownMenuItem>
                {!contact.isPrimary && (
                  <DropdownMenuItem onClick={() => handleTogglePrimary(contact.id)}>
                    <Star className="h-4 w-4 mr-2" />
                    Ana Kişi Yap
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  İletişim Geçmişi
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleDelete(contact)}
                  className="text-red-600"
                  disabled={contact.isPrimary}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Sil
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-2">
            {contact.email && (
              <div className="flex items-center space-x-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${contact.email}`} className="hover:underline">
                  {contact.email}
                </a>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${contact.phone}`} className="hover:underline">
                  {contact.phone}
                  {contact.extension && ` dahili ${contact.extension}`}
                </a>
              </div>
            )}
            {contact.mobile && (
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${contact.mobile}`} className="hover:underline">
                  {contact.mobile} (Cep)
                </a>
              </div>
            )}
          </div>
          
          {contact.notes && (
            <div className="mt-3 p-2 bg-muted/50 rounded text-sm">
              {contact.notes}
            </div>
          )}
          
          {contact.tags && contact.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {contact.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-4">
            <span>
              Son iletişim: {contact.lastContactDate ? formatDate(contact.lastContactDate) : 'Henüz yok'}
            </span>
            <span>{contact.contactCount} iletişim</span>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>İlgili Kişiler</span>
              </CardTitle>
              <CardDescription>
                {account.name} hesabına bağlı kontak kişilerin listesi
              </CardDescription>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Kişi Ekle
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
          
          {/* Summary */}
          <div className="grid grid-cols-4 gap-4 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{contacts.length}</div>
              <div className="text-xs text-muted-foreground">Toplam Kişi</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {contacts.filter(c => c.isActive).length}
              </div>
              <div className="text-xs text-muted-foreground">Aktif</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {contacts.filter(c => c.role === ContactRole.PRIMARY).length}
              </div>
              <div className="text-xs text-muted-foreground">Ana Kişi</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {contacts.reduce((sum, c) => sum + c.contactCount, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Toplam İletişim</div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Kişi ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-8"
              />
            </div>
            
            <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as ContactRole | 'ALL')}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Roller</SelectItem>
                {Object.entries(CONTACT_ROLE_LABELS).map(([role, label]) => (
                  <SelectItem key={role} value={role}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="active-only"
                checked={showActiveOnly}
                onChange={(e) => setShowActiveOnly(e.target.checked)}
              />
              <Label htmlFor="active-only" className="text-sm">Sadece Aktifler</Label>
            </div>
          </div>
          
          {/* Contacts Grid */}
          {filteredContacts.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                {searchTerm || roleFilter !== 'ALL' 
                  ? 'Kriterlere uygun kişi bulunamadı' 
                  : 'Henüz kişi eklenmemiş'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredContacts.map((contact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Contact Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingContact ? 'Kişi Bilgilerini Düzenle' : 'Yeni Kişi Ekle'}
            </DialogTitle>
            <DialogDescription>
              Kişi bilgilerini girin ve kaydedin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Ad *</Label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  placeholder="Ad..."
                />
              </div>
              <div>
                <Label>Soyad *</Label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  placeholder="Soyad..."
                />
              </div>
            </div>
            
            {/* Title & Department */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Unvan</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Müdür, Uzman, vb..."
                />
              </div>
              <div>
                <Label>Departman</Label>
                <Input
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  placeholder="Muhasebe, Satış, vb..."
                />
              </div>
            </div>
            
            {/* Role */}
            <div>
              <Label>Rol</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value as ContactRole})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CONTACT_ROLE_LABELS).map(([role, label]) => (
                    <SelectItem key={role} value={role}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Contact Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>E-posta</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="e-posta@example.com"
                />
              </div>
              <div>
                <Label>Telefon</Label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="+90 212 xxx xx xx"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Cep Telefonu</Label>
                <Input
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                  placeholder="+90 5xx xxx xx xx"
                />
              </div>
              <div>
                <Label>Dahili</Label>
                <Input
                  value={formData.extension}
                  onChange={(e) => setFormData({...formData, extension: e.target.value})}
                  placeholder="1234"
                />
              </div>
            </div>
            
            {/* Preferences */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tercih Edilen İletişim</Label>
                <Select value={formData.preferredContactMethod} onValueChange={(value) => setFormData({...formData, preferredContactMethod: value as ContactMethod})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CONTACT_METHOD_LABELS).map(([method, label]) => (
                      <SelectItem key={method} value={method}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Dil</Label>
                <Select value={formData.language} onValueChange={(value) => setFormData({...formData, language: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tr">Türkçe</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="de">Deutsch</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Marketing */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="allow-marketing"
                checked={formData.allowMarketing}
                onChange={(e) => setFormData({...formData, allowMarketing: e.target.checked})}
              />
              <Label htmlFor="allow-marketing">Pazarlama e-postalarına izin ver</Label>
            </div>
            
            {/* Tags */}
            <div>
              <Label>Etiketler</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({...formData, tags: e.target.value})}
                placeholder="etiket1, etiket2, etiket3"
              />
              <p className="text-xs text-muted-foreground mt-1">Virgülle ayırın</p>
            </div>
            
            {/* Notes */}
            <div>
              <Label>Notlar</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Kişi hakkında notlar..."
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSubmit}>
              {editingContact ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Hook for using contacts with real API
export function useContacts(accountId: string) {
  const [contacts, setContacts] = useState<ContactInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch contacts from real API
  const fetchContacts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/contacts`);
      if (!response.ok) {
        throw new Error('Failed to fetch contacts');
      }
      const result = await response.json();
      if (result.success) {
        setContacts(result.data || []);
      } else {
        throw new Error(result.error || 'Failed to load contacts');
      }
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data on error
      setContacts(MOCK_CONTACTS.filter(contact => contact.accountId === accountId));
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (accountId) {
      fetchContacts();
    }
  }, [accountId]);

  const addContact = async (contact: Omit<ContactInfo, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contact),
      });

      if (!response.ok) {
        throw new Error('Failed to add contact');
      }

      const result = await response.json();
      if (result.success) {
        // Add to local state immediately for better UX
        setContacts(prev => [result.data, ...prev]);
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to add contact');
      }
    } catch (err) {
      console.error('Error adding contact:', err);
      throw err;
    }
  };

  const updateContact = async (contactId: string, updates: Partial<ContactInfo>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/contacts`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: contactId, ...updates }),
      });

      if (!response.ok) {
        throw new Error('Failed to update contact');
      }

      const result = await response.json();
      if (result.success) {
        // Update local state
        setContacts(prev =>
          prev.map(contact =>
            contact.id === contactId ? { ...contact, ...updates, updatedAt: new Date() } : contact
          )
        );
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to update contact');
      }
    } catch (err) {
      console.error('Error updating contact:', err);
      throw err;
    }
  };

  const deleteContact = async (contactId: string) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/contacts?contactId=${contactId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete contact');
      }

      const result = await response.json();
      if (result.success) {
        // Remove from local state
        setContacts(prev => prev.filter(contact => contact.id !== contactId));
      } else {
        throw new Error(result.error || 'Failed to delete contact');
      }
    } catch (err) {
      console.error('Error deleting contact:', err);
      throw err;
    }
  };

  return {
    contacts,
    loading,
    error,
    addContact,
    updateContact,
    deleteContact,
    refetch: fetchContacts,
  };
}