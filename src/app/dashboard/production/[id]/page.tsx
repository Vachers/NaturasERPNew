'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, CheckCircle, Play, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useParams, useRouter } from 'next/navigation';
import type { Production } from '@/types/production';

const statusLabel: Record<string,string> = { 
  PLANNED:'Planlandı', 
  IN_PROGRESS:'Üretimde', 
  COMPLETED:'Tamamlandı', 
  CANCELLED:'İptal' 
};

const statusColor: Record<string,string> = { 
  PLANNED:'bg-blue-100 text-blue-700', 
  IN_PROGRESS:'bg-amber-100 text-amber-700', 
  COMPLETED:'bg-green-100 text-green-700', 
  CANCELLED:'bg-red-100 text-red-700' 
};

function formatDate(d: string | Date) { 
  return new Date(d).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric', hour:'2-digit', minute:'2-digit'}); 
}

function formatNum(n: number) { 
  return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n); 
}

export default function ProductionDetailPage() {
  const [production, setProduction] = useState<Production | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/production/${id}`);
      const json = await res.json();
      if (json.success) {
        setProduction(json.data);
      } else {
        toast({ title: 'Hata', description: json.error, variant: 'destructive' });
        router.push('/dashboard/production');
      }
    } catch (error) {
      toast({ title: 'Hata', description: 'Veri yüklenemedi', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/production/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus,
          startDate: newStatus === 'IN_PROGRESS' ? new Date().toISOString() : undefined
        })
      });
      
      const json = await res.json();
      
      if (json.success) {
        toast({ title: 'Başarılı', description: 'Durum güncellendi' });
        loadData();
      } else {
        toast({ title: 'Hata', description: json.error, variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Hata', description: 'Durum güncellenemedi', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!production) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/production">
              <ArrowLeft className="h-4 w-4 mr-1" /> Geri
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{production.code}</h1>
            <p className="text-sm text-muted-foreground">{production.outputProductName}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {production.status === 'PLANNED' && (
            <Button size="sm" onClick={() => handleStatusChange('IN_PROGRESS')}>
              <Play className="h-4 w-4 mr-1" /> Başlat
            </Button>
          )}
          {production.status === 'IN_PROGRESS' && (
            <Button size="sm" variant="outline" asChild>
              <Link href={`/dashboard/production/${id}/complete`}>
                <CheckCircle className="h-4 w-4 mr-1" /> Tamamla
              </Link>
            </Button>
          )}
          {(production.status === 'PLANNED' || production.status === 'IN_PROGRESS') && (
            <Button size="sm" variant="destructive" onClick={() => handleStatusChange('CANCELLED')}>
              <XCircle className="h-4 w-4 mr-1" /> İptal
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Durum</p>
            <Badge className={statusColor[production.status]}>
              {statusLabel[production.status]}
            </Badge>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Planlanan Miktar</p>
            <p className="text-xl font-semibold">
              {production.plannedOutputQuantity ? formatNum(production.plannedOutputQuantity) + ' kg' : '—'}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Gerçekleşen Miktar</p>
            <p className="text-xl font-semibold">
              {production.actualOutputQuantity ? formatNum(production.actualOutputQuantity) + ' kg' : '—'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Genel Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Planlanan Tarih:</span>
              <span className="text-sm font-medium">{formatDate(production.plannedDate)}</span>
            </div>
            {production.startDate && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Başlangıç:</span>
                <span className="text-sm font-medium">{formatDate(production.startDate)}</span>
              </div>
            )}
            {production.endDate && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Bitiş:</span>
                <span className="text-sm font-medium">{formatDate(production.endDate)}</span>
              </div>
            )}
            {production.operatorName && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Operatör:</span>
                <span className="text-sm font-medium">{production.operatorName}</span>
              </div>
            )}
            {production.cost && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Maliyet:</span>
                <span className="text-sm font-medium">{formatNum(production.cost)} TL</span>
              </div>
            )}
          </CardContent>
        </Card>

        {production.status === 'COMPLETED' && (
          <Card>
            <CardHeader>
              <CardTitle>Performans Metrikleri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {production.efficiency && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Verimlilik:</span>
                  <span className="text-sm font-medium">%{formatNum(production.efficiency)}</span>
                </div>
              )}
              {production.waste !== undefined && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Fire:</span>
                  <span className="text-sm font-medium">{formatNum(production.waste)} kg</span>
                </div>
              )}
              {production.wastePercentage !== undefined && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Fire Oranı:</span>
                  <span className="text-sm font-medium">%{formatNum(production.wastePercentage)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Girdi Malzemeler</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Malzeme Kodu</TableHead>
                <TableHead>Malzeme Adı</TableHead>
                <TableHead className="text-right">Miktar</TableHead>
                <TableHead>Birim</TableHead>
                {production.materials?.some(m => m.lotNumber) && <TableHead>Lot No</TableHead>}
                {production.materials?.some(m => m.supplierName) && <TableHead>Tedarikçi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {production.materials && production.materials.length > 0 ? (
                production.materials.map((material: any) => (
                  <TableRow key={material.id}>
                    <TableCell className="font-mono text-sm">{material.materialCode}</TableCell>
                    <TableCell className="font-medium">{material.materialName}</TableCell>
                    <TableCell className="text-right font-semibold">{formatNum(material.quantity)}</TableCell>
                    <TableCell>{material.unit}</TableCell>
                    {production.materials?.some(m => m.lotNumber) && (
                      <TableCell>{material.lotNumber || '—'}</TableCell>
                    )}
                    {production.materials?.some(m => m.supplierName) && (
                      <TableCell>{material.supplierName || '—'}</TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Malzeme bulunamadı
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {production.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notlar</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{production.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
