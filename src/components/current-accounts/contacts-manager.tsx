'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  Edit,
  Trash2,
  MoreHorizontal,
  Star,
  Eye,
  UserCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';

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
  email?: string;
  phone?: string;
  mobile?: string;
  extension?: string;
  address?: string;
  city?: string;
  country?: string;
  birthday?: Date;
  notes?: string;
  tags?: string[];
  preferredContactMethod: ContactMethod;
  allowMarketing: boolean;
  language: string;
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

const CONTACT_ROLE_LABELS: Record<string, string> = {
  [ContactRole.PRIMARY]: 'Ana Kişi',
  [ContactRole.FINANCE]: 'Muhasebe',
  [ContactRole.PURCHASING]: 'Satın Alma',
  [ContactRole.SALES]: 'Satış',
  [ContactRole.TECHNICAL]: 'Teknik',
  [ContactRole.MANAGEMENT]: 'Yönetim',
  [ContactRole.HR]: 'İnsan Kaynakları',
  [ContactRole.OTHER]: 'Diğer',
};

const CONTACT_METHOD_LABELS: Record<string, string> = {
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
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactInfo | null>(null);
  const { toast } = useToast();

  const { contacts, loading, error, addContact, updateContact, deleteContact } = useContacts(account.id);

  React.useEffect(() => {
    if (onCountChange) onCountChange(contacts.length);
  }, [contacts.length, onCountChange]);

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', title: '', department: '',
    role: ContactRole.OTHER, email: '', phone: '', mobile: '', extension: '',
    preferredContactMethod: ContactMethod.EMAIL, allowMarketing: false,
    language: 'tr', notes: '', tags: '',
  });

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = !searchTerm ||
      (contact.firstName + ' ' + contact.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || contact.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const activeCount = contacts.filter(c => c.isActive).length;
  const primaryCount = contacts.filter(c => c.isPrimary).length;
  const totalComms = contacts.reduce((sum, c) => sum + c.contactCount, 0);

  const resetForm = () => {
    setFormData({
      firstName: '', lastName: '', title: '', department: '',
      role: ContactRole.OTHER, email: '', phone: '', mobile: '', extension: '',
      preferredContactMethod: ContactMethod.EMAIL, allowMarketing: false,
      language: 'tr', notes: '', tags: '',
    });
    setEditingContact(null);
  };

  const handleSubmit = async () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast({ title: 'Hata', description: 'Ad ve soyad zorunludur.', variant: 'destructive' });
      return;
    }
    const contactData: any = {
      accountId: account.id, firstName: formData.firstName.trim(), lastName: formData.lastName.trim(),
      title: formData.title.trim() || undefined, department: formData.department.trim() || undefined,
      role: formData.role, isPrimary: contacts.length === 0, isActive: true,
      email: formData.email.trim() || undefined, phone: formData.phone.trim() || undefined,
      mobile: formData.mobile.trim() || undefined, extension: formData.extension.trim() || undefined,
      preferredContactMethod: formData.preferredContactMethod, allowMarketing: formData.allowMarketing,
      language: formData.language, notes: formData.notes.trim() || undefined,
      tags: formData.tags ? formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : undefined,
      createdBy: 'current-user', createdByName: 'Current User', contactCount: 0,
    };
    try {
      if (editingContact) {
        await updateContact(editingContact.id, contactData);
        if (onUpdate) onUpdate(editingContact.id, contactData);
        toast({ title: 'Başarılı', description: 'Kişi güncellendi.' });
      } else {
        await addContact(contactData);
        if (onAdd) onAdd(contactData);
        toast({ title: 'Başarılı', description: 'Yeni kişi eklendi.' });
      }
      setIsAddDialogOpen(false);
      resetForm();
    } catch {
      toast({ title: 'Hata', description: 'İşlem sırasında hata oluştu.', variant: 'destructive' });
    }
  };

  const handleEdit = (contact: ContactInfo) => {
    setEditingContact(contact);
    setFormData({
      firstName: contact.firstName, lastName: contact.lastName,
      title: contact.title || '', department: contact.department || '',
      role: contact.role, email: contact.email || '', phone: contact.phone || '',
      mobile: contact.mobile || '', extension: contact.extension || '',
      preferredContactMethod: contact.preferredContactMethod,
      allowMarketing: contact.allowMarketing, language: contact.language,
      notes: contact.notes || '', tags: contact.tags?.join(', ') || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleTogglePrimary = async (contactId: string) => {
    try {
      for (const c of contacts) {
        if (c.isPrimary && c.id !== contactId) await updateContact(c.id, { isPrimary: false });
      }
      await updateContact(contactId, { isPrimary: true });
      toast({ title: 'Başarılı', description: 'Ana kişi değiştirildi.' });
    } catch {
      toast({ title: 'Hata', description: 'Ana kişi değiştirilemedi.', variant: 'destructive' });
    }
  };

  const handleDelete = async (contact: ContactInfo) => {
    if (contact.isPrimary) {
      toast({ title: 'Hata', description: 'Ana kişi silinemez.', variant: 'destructive' });
      return;
    }
    if (window.confirm(contact.firstName + ' ' + contact.lastName + ' silinsin mi?')) {
      try {
        await deleteContact(contact.id);
        if (onDelete) onDelete(contact.id);
        toast({ title: 'Başarılı', description: 'Kişi silindi.' });
      } catch {
        toast({ title: 'Hata', description: 'Kişi silinemedi.', variant: 'destructive' });
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            İlgili Kişiler ({filteredContacts.length})
          </CardTitle>
          <Button size="sm" onClick={() => { resetForm(); setIsAddDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Kişi Ekle
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Toplam Kişi</p>
                <p className="text-lg font-bold text-blue-700">{contacts.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Aktif</p>
                <p className="text-lg font-bold text-green-700">{activeCount}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">Ana Kişi</p>
                <p className="text-lg font-bold text-yellow-700">{primaryCount}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Toplam İletişim</p>
                <p className="text-lg font-bold text-purple-700">{totalComms}</p>
              </div>
              <Phone className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Kişi ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-64" />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Rol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Roller</SelectItem>
              {Object.entries(CONTACT_ROLE_LABELS).map(([role, label]) => (
                <SelectItem key={role} value={role}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Kişiler yükleniyor...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div className="text-center">
              <p className="text-red-600 font-medium">Hata Oluştu</p>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Tekrar Dene</Button>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ad Soyad</TableHead>
                  <TableHead>Unvan</TableHead>
                  <TableHead>Departman</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>E-posta</TableHead>
                  <TableHead>Telefon</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">Kişi bulunamadı</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {contact.firstName} {contact.lastName}
                          {contact.isPrimary && <Badge variant="default" className="text-xs">Ana</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>{contact.title || '-'}</TableCell>
                      <TableCell>{contact.department || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{CONTACT_ROLE_LABELS[contact.role] || contact.role}</Badge>
                      </TableCell>
                      <TableCell>
                        {contact.email ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span className="max-w-32 truncate">{contact.email}</span>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {contact.phone || contact.mobile ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            {contact.phone || contact.mobile}
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={contact.isActive ? 'default' : 'destructive'}>
                          {contact.isActive ? 'Aktif' : 'Pasif'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(contact)}>
                              <Edit className="h-4 w-4 mr-2" />Düzenle
                            </DropdownMenuItem>
                            {!contact.isPrimary && (
                              <DropdownMenuItem onClick={() => handleTogglePrimary(contact.id)}>
                                <Star className="h-4 w-4 mr-2" />Ana Kişi Yap
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(contact)} className="text-destructive" disabled={contact.isPrimary}>
                              <Trash2 className="h-4 w-4 mr-2" />Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingContact ? 'Kişi Düzenle' : 'Yeni Kişi Ekle'}</DialogTitle>
            <DialogDescription>Kişi bilgilerini girin.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Ad *</Label><Input value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} placeholder="Ad..." /></div>
              <div><Label>Soyad *</Label><Input value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} placeholder="Soyad..." /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Unvan</Label><Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="Müdür, Uzman..." /></div>
              <div><Label>Departman</Label><Input value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} placeholder="Muhasebe, Satış..." /></div>
            </div>
            <div>
              <Label>Rol</Label>
              <Select value={formData.role} onValueChange={(v) => setFormData({...formData, role: v as ContactRole})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(CONTACT_ROLE_LABELS).map(([role, label]) => (
                    <SelectItem key={role} value={role}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>E-posta</Label><Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="e-posta@example.com" /></div>
              <div><Label>Telefon</Label><Input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="+90 212 xxx xx xx" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Cep Telefonu</Label><Input type="tel" value={formData.mobile} onChange={(e) => setFormData({...formData, mobile: e.target.value})} placeholder="+90 5xx xxx xx xx" /></div>
              <div><Label>Dahili</Label><Input value={formData.extension} onChange={(e) => setFormData({...formData, extension: e.target.value})} placeholder="1234" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tercih Edilen İletişim</Label>
                <Select value={formData.preferredContactMethod} onValueChange={(v) => setFormData({...formData, preferredContactMethod: v as ContactMethod})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CONTACT_METHOD_LABELS).map(([m, l]) => (
                      <SelectItem key={m} value={m}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Dil</Label>
                <Select value={formData.language} onValueChange={(v) => setFormData({...formData, language: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tr">Türkçe</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="de">Deutsch</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Etiketler</Label><Input value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} placeholder="etiket1, etiket2" /><p className="text-xs text-muted-foreground mt-1">Virgülle ayırın</p></div>
            <div><Label>Notlar</Label><Input value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Kişi hakkında notlar..." /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>İptal</Button>
            <Button onClick={handleSubmit}>{editingContact ? 'Güncelle' : 'Kaydet'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// Hook for using contacts with real API
export function useContacts(accountId: string) {
  const [contacts, setContacts] = useState<ContactInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/current-accounts/' + accountId + '/contacts');
      if (!response.ok) throw new Error('Failed to fetch contacts');
      const result = await response.json();
      if (result.success) {
        setContacts(result.data || []);
      } else {
        throw new Error(result.error || 'Failed to load contacts');
      }
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (accountId) fetchContacts();
  }, [accountId]);

  const addContact = async (contact: Omit<ContactInfo, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/contacts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(contact),
    });
    if (!response.ok) throw new Error('Failed to add contact');
    const result = await response.json();
    if (result.success) { setContacts(prev => [result.data, ...prev]); return result.data; }
    throw new Error(result.error || 'Failed to add contact');
  };

  const updateContact = async (contactId: string, updates: Partial<ContactInfo>) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/contacts', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: contactId, ...updates }),
    });
    if (!response.ok) throw new Error('Failed to update contact');
    const result = await response.json();
    if (result.success) {
      setContacts(prev => prev.map(c => c.id === contactId ? { ...c, ...updates, updatedAt: new Date() } : c));
      return result.data;
    }
    throw new Error(result.error || 'Failed to update contact');
  };

  const deleteContact = async (contactId: string) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/contacts?contactId=' + contactId, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete contact');
    const result = await response.json();
    if (result.success) { setContacts(prev => prev.filter(c => c.id !== contactId)); }
    else throw new Error(result.error || 'Failed to delete contact');
  };

  return { contacts, loading, error, addContact, updateContact, deleteContact, refetch: fetchContacts };
}
