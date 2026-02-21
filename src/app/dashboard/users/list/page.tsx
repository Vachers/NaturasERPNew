"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Users, Search, RefreshCw, UserPlus, Pencil, Lock, Unlock, Key, Eye, EyeOff, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const fmtDate = (d: string | null) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

const roleMap: Record<string, { label: string; color: string }> = {
  ADMIN: { label: "Yönetici", color: "bg-red-100 text-red-700 border-red-200" },
  MANAGER: { label: "Müdür", color: "bg-purple-100 text-purple-700 border-purple-200" },
  USER: { label: "Kullanıcı", color: "bg-blue-100 text-blue-700 border-blue-200" },
  VIEWER: { label: "Görüntüleyici", color: "bg-gray-100 text-gray-600 border-gray-200" },
};

const RoleBadge = ({ role }: { role: string }) => {
  const r = roleMap[role] || { label: role, color: "bg-gray-100 text-gray-600" };
  return <Badge variant="outline" className={"text-xs font-medium " + r.color}>{r.label}</Badge>;
};

const emptyForm = { name: "", email: "", password: "", role: "USER", department: "", phone: "" };

export default function UsersListPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTarget, setResetTarget] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      const json = await res.json();
      if (json.success) setUsers(json.data || []);
    } catch {
      toast({ title: "Hata", description: "Veriler yüklenemedi", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadData(); }, []);
  const filtered = useMemo(() => {
    let list = [...users];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(u => (u.name || "").toLowerCase().includes(s) || (u.email || "").toLowerCase().includes(s) || (u.department || "").toLowerCase().includes(s));
    }
    if (roleFilter !== "all") list = list.filter(u => u.role === roleFilter);
    if (statusFilter !== "all") list = list.filter(u => statusFilter === "active" ? u.isActive : !u.isActive);
    return list;
  }, [users, search, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => u.isActive).length,
    inactive: users.filter(u => !u.isActive).length,
    locked: users.filter(u => u.lockedUntil && new Date(u.lockedUntil) > new Date()).length,
  }), [users]);

  const openCreate = () => { setEditUser(null); setForm(emptyForm); setShowPw(false); setShowModal(true); };
  const openEdit = (u: any) => {
    setEditUser(u);
    setForm({ name: u.name || "", email: u.email || "", password: "", role: u.role || "USER", department: u.department || "", phone: u.phone || "" });
    setShowPw(false);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: "Hata", description: "Ad ve email zorunludur", variant: "destructive" });
      return;
    }
    if (!editUser && (!form.password || form.password.length < 6)) {
      toast({ title: "Hata", description: "Şifre en az 6 karakter olmalı", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const url = editUser ? "/api/users/" + editUser.id : "/api/users";
      const body: any = { name: form.name.trim(), email: form.email.trim(), role: form.role, department: form.department || null, phone: form.phone || null };
      if (form.password) body.password = form.password;
      const res = await fetch(url, { method: editUser ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (json.success) {
        toast({ title: "Başarılı", description: editUser ? "Güncellendi" : "Oluşturuldu" });
        setShowModal(false);
        loadData();
      } else {
        toast({ title: "Hata", description: json.error || "İşlem başarısız", variant: "destructive" });
      }
    } catch {
      toast({ title: "Hata", description: "Bağlantı hatası", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: any) => {
    try {
      const res = await fetch("/api/users/" + u.id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !u.isActive }) });
      const json = await res.json();
      if (json.success) {
        toast({ title: "Başarılı", description: u.isActive ? "Devre dışı bırakıldı" : "Aktif edildi" });
        loadData();
      } else {
        toast({ title: "Hata", description: json.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Hata", description: "İşlem başarısız", variant: "destructive" });
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast({ title: "Hata", description: "Şifre en az 6 karakter olmalı", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/users/" + resetTarget.id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: newPassword }) });
      const json = await res.json();
      if (json.success) {
        toast({ title: "Başarılı", description: "Şifre sıfırlandı" });
        setShowResetModal(false);
        setNewPassword("");
      } else {
        toast({ title: "Hata", description: json.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Hata", description: "İşlem başarısız", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: any) => {
    if (!confirm(u.name + " kullanıcısını silmek istediğinize emin misiniz?")) return;
    try {
      const res = await fetch("/api/users/" + u.id, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        toast({ title: "Başarılı", description: "Kullanıcı silindi" });
        loadData();
      } else {
        toast({ title: "Hata", description: json.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Hata", description: "İşlem başarısız", variant: "destructive" });
    }
  };
  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Kullanıcı Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Sistem kullanıcılarını yönetin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
            <RefreshCw className={"h-3.5 w-3.5 mr-1.5" + (loading ? " animate-spin" : "")} /> Yenile
          </Button>
          <Button size="sm" onClick={openCreate} className="bg-green-600 hover:bg-green-700">
            <UserPlus className="h-3.5 w-3.5 mr-1.5" /> Yeni Kullanıcı
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-muted-foreground">Toplam</p><p className="text-xl font-bold">{stats.total}</p></div>
              <Users className="h-8 w-8 text-blue-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-muted-foreground">Aktif</p><p className="text-xl font-bold text-green-600">{stats.active}</p></div>
              <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-muted-foreground">Pasif</p><p className="text-xl font-bold text-orange-600">{stats.inactive}</p></div>
              <div className="h-2.5 w-2.5 rounded-full bg-orange-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-muted-foreground">Kilitli</p><p className="text-xl font-bold text-red-600">{stats.locked}</p></div>
              <Lock className="h-8 w-8 text-red-500/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Ad, email, departman ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[150px] h-9"><SelectValue placeholder="Rol" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Roller</SelectItem>
                <SelectItem value="ADMIN">Yönetici</SelectItem>
                <SelectItem value="MANAGER">Müdür</SelectItem>
                <SelectItem value="USER">Kullanıcı</SelectItem>
                <SelectItem value="VIEWER">Görüntüleyici</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px] h-9"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-xs text-muted-foreground">{filtered.length} kullanıcı</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold">Kullanıcı</TableHead>
                  <TableHead className="text-xs font-semibold">Email</TableHead>
                  <TableHead className="text-xs font-semibold hidden sm:table-cell">Departman</TableHead>
                  <TableHead className="text-xs font-semibold">Rol</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold hidden md:table-cell">Son Giriş</TableHead>
                  <TableHead className="text-xs font-semibold text-center">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <Users className="h-10 w-10 mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">Kullanıcı bulunamadı</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map(u => {
                    const isLocked = u.lockedUntil && new Date(u.lockedUntil) > new Date();
                    return (
                      <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center text-xs font-semibold text-green-700 flex-shrink-0">
                              {(u.name || "?").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-sm leading-tight">{u.name || "—"}</p>
                              {u.phone && <p className="text-[11px] text-muted-foreground">{u.phone}</p>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{u.email}</TableCell>
                        <TableCell className="text-sm hidden sm:table-cell">{u.department || "—"}</TableCell>
                        <TableCell><RoleBadge role={u.role} /></TableCell>
                        <TableCell className="text-center">
                          {isLocked ? (
                            <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 text-xs">Kilitli</Badge>
                          ) : (
                            <Badge variant="outline" className={u.isActive ? "bg-green-50 text-green-600 border-green-200 text-xs" : "bg-gray-50 text-gray-500 border-gray-200 text-xs"}>
                              {u.isActive ? "Aktif" : "Pasif"}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{fmtDate(u.lastLogin)}</TableCell>
                        <TableCell>
                          <TooltipProvider delayDuration={0}>
                            <div className="flex items-center justify-center gap-0.5">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => openEdit(u)}>
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Düzenle</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-amber-600 hover:text-amber-700 hover:bg-amber-50" onClick={() => { setResetTarget(u); setNewPassword(""); setShowResetModal(true); }}>
                                    <Key className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Şifre Sıfırla</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className={"h-7 w-7 " + (u.isActive ? "text-orange-600 hover:text-orange-700 hover:bg-orange-50" : "text-green-600 hover:text-green-700 hover:bg-green-50")} onClick={() => handleToggleActive(u)}>
                                    {u.isActive ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">{u.isActive ? "Devre Dışı Bırak" : "Aktifleştir"}</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(u)}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Sil</TooltipContent>
                              </Tooltip>
                            </div>
                          </TooltipProvider>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {/* Create/Edit Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editUser ? "Kullanıcı Düzenle" : "Yeni Kullanıcı"}</DialogTitle>
            <DialogDescription>{editUser ? "Kullanıcı bilgilerini güncelleyin" : "Sisteme yeni kullanıcı ekleyin"}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Ad Soyad *</Label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ad Soyad" className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Email *</Label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@firma.com" className="h-9" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Rol</Label>
                <Select value={form.role} onValueChange={v => setForm({ ...form, role: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Yönetici</SelectItem>
                    <SelectItem value="MANAGER">Müdür</SelectItem>
                    <SelectItem value="USER">Kullanıcı</SelectItem>
                    <SelectItem value="VIEWER">Görüntüleyici</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Departman</Label>
                <Input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="Departman" className="h-9" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Telefon</Label>
                <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="05xx xxx xx xx" className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{editUser ? "Yeni Şifre (opsiyonel)" : "Şifre *"}</Label>
                <div className="relative">
                  <Input type={showPw ? "text" : "password"} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={editUser ? "Boş = değişmez" : "Min. 6 karakter"} className="h-9 pr-9" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>İptal</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-700">
              {saving ? "Kaydediliyor..." : editUser ? "Güncelle" : "Oluştur"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Modal */}
      <Dialog open={showResetModal} onOpenChange={setShowResetModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Şifre Sıfırla</DialogTitle>
            <DialogDescription>{resetTarget?.name} için yeni şifre belirleyin</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Yeni Şifre</Label>
              <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 6 karakter" className="h-9" autoFocus />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResetModal(false)} disabled={saving}>İptal</Button>
            <Button onClick={handleResetPassword} disabled={saving} className="bg-red-600 hover:bg-red-700">
              {saving ? "Sıfırlanıyor..." : "Şifreyi Sıfırla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
