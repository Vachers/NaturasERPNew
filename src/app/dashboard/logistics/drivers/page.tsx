"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, UserPlus, Phone, Mail, Award, Truck, Search } from "lucide-react"

interface Driver {
  id: string
  fullName: string
  phone: string
  phoneSecondary: string | null
  email: string | null
  licenseType: string | null
  truckPlate: string | null
  trailerPlate: string | null
  rating: number
  totalTrips: number
  isActive: boolean
  companyName: string | null
  companyCode: string | null
}

export default function DriversPage() {
  const router = useRouter()
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetchDrivers()
  }, [search])

  const fetchDrivers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      
      const res = await fetch(`/api/logistics/drivers?${params.toString()}`)
      const data = await res.json()
      
      if (data.success) {
        setDrivers(data.data)
      }
    } catch (error) {
      console.error('Error fetching drivers:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Şoför Yönetimi</h1>
          <p className="text-sm text-gray-500">Nakliye şoförlerini yönetin</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700">
          <UserPlus className="h-4 w-4 mr-2" />
          Yeni Şoför
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Toplam Şoför</p>
                <p className="text-2xl font-bold mt-1">{drivers.length}</p>
              </div>
              <Truck className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Aktif Şoför</p>
                <p className="text-2xl font-bold mt-1">
                  {drivers.filter(d => d.isActive).length}
                </p>
              </div>
              <Truck className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ortalama Rating</p>
                <p className="text-2xl font-bold mt-1">
                  {drivers.length > 0 
                    ? (drivers.reduce((sum, d) => sum + d.rating, 0) / drivers.length).toFixed(1)
                    : '0.0'}
                </p>
              </div>
              <Award className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Toplam Sefer</p>
                <p className="text-2xl font-bold mt-1">
                  {drivers.reduce((sum, d) => sum + d.totalTrips, 0)}
                </p>
              </div>
              <Truck className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Şoför adı veya telefon ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Drivers Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {drivers.length} şoför listeleniyor
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Şoför</TableHead>
                  <TableHead>Plaka</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Firma</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Sefer</TableHead>
                  <TableHead>Durum</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
                    </TableCell>
                  </TableRow>
                ) : drivers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <Truck className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm text-gray-500">Şoför bulunamadı</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  drivers.map((driver) => (
                    <TableRow key={driver.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => router.push(`/dashboard/logistics/drivers/${driver.id}`)}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-blue-600 hover:text-blue-800">{driver.fullName}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {driver.truckPlate && (
                            <div className="flex items-center gap-1 text-sm font-medium">
                              <Truck className="h-3 w-3 text-gray-600" />
                              {driver.truckPlate}
                            </div>
                          )}
                          {driver.trailerPlate && (
                            <div className="text-xs text-gray-500 ml-4">
                              Dorse: {driver.trailerPlate}
                            </div>
                          )}
                          {!driver.truckPlate && !driver.trailerPlate && (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3 text-gray-400" />
                            {driver.phone}
                          </div>
                          {driver.email && (
                            <div className="flex items-center gap-1 text-sm text-gray-500">
                              <Mail className="h-3 w-3" />
                              {driver.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {driver.companyName ? (
                          <div>
                            <p className="text-sm font-medium">{driver.companyName}</p>
                            <p className="text-xs text-gray-500">{driver.companyCode}</p>
                          </div>
                        ) : (
                          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                            Serbest
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-yellow-500" />
                          <span className="font-medium">{parseFloat(driver.rating?.toString() || '0').toFixed(1)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{driver.totalTrips}</span>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={driver.isActive 
                            ? "bg-green-50 text-green-700 border-green-200" 
                            : "bg-gray-50 text-gray-700 border-gray-200"
                          }
                        >
                          {driver.isActive ? 'Aktif' : 'Pasif'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
