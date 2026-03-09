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
  if (!d) return "\u2014";
  return new Date(d).toLocaleDateString("tr-TR", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
};

const roleMap: Record<string, { label: string; color: string }> = {
  ADMIN: { label: "Y\u00f6netici", color: "bg-red-100 text-red-700 border-red-200" },
  MANAGER: { label: "M\u00fcd\u00fcr", color: "bg-purple-100 text-purple-700 border-purple-200" },
  USER: { label: "Kullan\u0131c\u0131", color: "bg-blue-100 text-blue-700 border-blue-200" },
  VIEWER: { label: "G\u00f6r\u00fcnt\u00fcleyici", color: "bg-gray-100 text-gray-600 border-gray-200" },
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
}
