"use client"

import React, { useState, useEffect, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Search,
  Plus,
  Download,
  Upload,
  Filter,
  Calendar as CalendarIcon,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Receipt,
  CreditCard,
  Banknote,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  History,
  Printer,
  Clock
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { tr } from "date-fns/locale"
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getGroupedRowModel,
  getExpandedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  GroupingState,
  ExpandedState,
} from "@tanstack/react-table"

// Movement data type
interface Movement {
  id: string
  date: string
  type: "BORC" | "ALACAK"
  cariId: string
  cariName: string
  cariCode: string
  description: string
  amount: number
  balance?: number
  reference?: string
  documentType?: string
  documentNumber?: string
  dueDate?: string
  isPaid?: boolean
  paymentMethod?: string
  category?: string
  notes?: string
  createdAt: string
  createdBy?: string
}

// Sample data
const sampleMovements: Movement[] = [
  {
    id: "MOV001",
    date: "2024-03-20T10:30:00",
    type: "BORC",
    cariId: "CARI001",
    cariName: "ABC Kimya Ltd. Şti.",
    cariCode: "MUS-001",
    description: "Kimyasal A Alımı - Fatura",
    amount: 25000,
    balance: -25000,
    reference: "FTR-2024-0156",
    documentType: "invoice",
    documentNumber: "FTR-2024-0156",
    dueDate: "2024-04-20T00:00:00",
    isPaid: false,
    paymentMethod: "bank_transfer",
    category: "purchase",
    createdAt: "2024-03-20T10:30:00",
    createdBy: "Admin"
  },
  {
    id: "MOV002",
    date: "2024-03-19T14:15:00",
    type: "ALACAK",
    cariId: "CARI001",
    cariName: "ABC Kimya Ltd. Şti.",
    cariCode: "MUS-001",
    description: "Ödeme - Banka Havalesi",
    amount: 15000,
    balance: -10000,
    reference: "BNK-2024-0089",
    documentType: "payment",
    documentNumber: "ODM-2024-0089",
    isPaid: true,
    paymentMethod: "bank_transfer",
    category: "payment",
    notes: "Kısmi ödeme alındı",
    createdAt: "2024-03-19T14:15:00",
    createdBy: "Admin"
  },
  {
    id: "MOV003",
    date: "2024-03-18T09:00:00",
    type: "BORC",
    cariId: "CARI002",
    cariName: "XYZ Tekstil A.Ş.",
    cariCode: "TED-001",
    description: "Hammadde Satışı - Fatura",
    amount: 45000,
    balance: 45000,
    reference: "FTR-2024-0155",
    documentType: "invoice",
    documentNumber: "FTR-2024-0155",
    dueDate: "2024-04-18T00:00:00",
    isPaid: false,
    paymentMethod: "credit",
    category: "sales",
    createdAt: "2024-03-18T09:00:00",
    createdBy: "Admin"
  },
  {
    id: "MOV004",
    date: "2024-03-17T16:45:00",
    type: "ALACAK",
    cariId: "CARI003",
    cariName: "123 Metal San. Tic.",
    cariCode: "MUS-002",
    description: "Avans Ödemesi",
    amount: 10000,
    balance: 10000,
    reference: "AVN-2024-0034",
    documentType: "advance",
    documentNumber: "AVN-2024-0034",
    isPaid: true,
    paymentMethod: "cash",
    category: "advance",
    createdAt: "2024-03-17T16:45:00",
    createdBy: "Admin"
  },
  {
    id: "MOV005",
    date: "2024-03-16T11:20:00",
    type: "BORC",
    cariId: "CARI003",
    cariName: "123 Metal San. Tic.",
    cariCode: "MUS-002",
    description: "Metal Kaplama Satışı - Fatura",
    amount: 65000,
    balance: -55000,
    reference: "FTR-2024-0154",
    documentType: "invoice",
    documentNumber: "FTR-2024-0154",
    dueDate: "2024-05-16T00:00:00",
    isPaid: false,
    paymentMethod: "credit",
    category: "sales",
    notes: "2 aylık vade",
    createdAt: "2024-03-16T11:20:00",
    createdBy: "Admin"
  }
]

export default function CariHareketlerPage() {
  const searchParams = useSearchParams()
  const accountId = searchParams.get("account")
  
  const [movements, setMovements] = useState<Movement[]>(sampleMovements)
  const [selectedMovement, setSelectedMovement] = useState<Movement | null>(null)
  const [newMovementDialog, setNewMovementDialog] = useState(false)
  const [detailsDialog, setDetailsDialog] = useState(false)
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date())
  })
  
  // Table state
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [grouping, setGrouping] = useState<GroupingState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [globalFilter, setGlobalFilter] = useState("")

  // Filter movements based on account if provided
  const filteredMovements = useMemo(() => {
    if (accountId) {
      return movements.filter(m => m.cariId === accountId)
    }
    return movements
  }, [movements, accountId])

  // Calculate statistics
  const stats = useMemo(() => {
    const filtered = filteredMovements.filter(m => {
      if (!dateRange.from || !dateRange.to) return true
      const movDate = parseISO(m.date)
      return movDate >= dateRange.from && movDate <= dateRange.to
    })

    return {
      totalDebit: filtered.filter(m => m.type === "BORC").reduce((sum, m) => sum + m.amount, 0),
      totalCredit: filtered.filter(m => m.type === "ALACAK").reduce((sum, m) => sum + m.amount, 0),
      balance: filtered.reduce((sum, m) => {
        return sum + (m.type === "ALACAK" ? m.amount : -m.amount)
      }, 0),
      count: filtered.length,
      unpaidCount: filtered.filter(m => !m.isPaid && m.documentType === "invoice").length,
      overdue: filtered.filter(m => {
        if (!m.dueDate || m.isPaid) return false
        return parseISO(m.dueDate) < new Date()
      }).length
    }
  }, [filteredMovements, dateRange])

  // Table columns definition
  const columns = useMemo<ColumnDef<Movement>[]>(() => [
    {
      id: "select",
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={(e) => table.toggleAllPageRowsSelected(!!e.target.checked)}
          className="rounded border-gray-300"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={(e) => row.toggleSelected(!!e.target.checked)}
          className="rounded border-gray-300"
        />
      ),
      size: 40,
    },
    {
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Tarih
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="ml-2 h-4 w-4" />
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <div className="font-medium">
            {format(parseISO(row.getValue("date")), "dd MMM yyyy", { locale: tr })}
          </div>
          <div className="text-xs text-muted-foreground">
            {format(parseISO(row.getValue("date")), "HH:mm")}
          </div>
        </div>
      ),
      size: 120,
    },
    {
      accessorKey: "type",
      header: "Tip",
      cell: ({ row }) => {
        const type = row.getValue("type") as string
        return (
          <Badge className={cn(
            "font-medium",
            type === "BORC" 
              ? "bg-red-100 text-red-700 border-red-200" 
              : "bg-green-100 text-green-700 border-green-200"
          )}>
            {type === "BORC" ? "Borç" : "Alacak"}
          </Badge>
        )
      },
      size: 100,
    },
    {
      accessorKey: "cariName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Cari Hesap
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.getValue("cariName")}</div>
          <div className="text-xs text-muted-foreground">{row.original.cariCode}</div>
        </div>
      ),
      size: 200,
    },
    {
      accessorKey: "description",
      header: "Açıklama",
      cell: ({ row }) => (
        <div className="space-y-1">
          <div className="text-sm">{row.getValue("description")}</div>
          {row.original.reference && (
            <div className="text-xs text-muted-foreground">
              Ref: {row.original.reference}
            </div>
          )}
        </div>
      ),
      size: 250,
    },
    {
      accessorKey: "amount",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Tutar
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const amount = row.getValue("amount") as number
        const type = row.original.type
        return (
          <div className={cn(
            "text-right font-bold",
            type === "BORC" ? "text-red-600" : "text-green-600"
          )}>
            {type === "BORC" ? "-" : "+"}₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        )
      },
      size: 120,
    },
    {
      accessorKey: "balance",
      header: "Bakiye",
      cell: ({ row }) => {
        const balance = row.original.balance || 0
        return (
          <div className={cn(
            "text-right font-medium",
            balance < 0 ? "text-red-600" : balance > 0 ? "text-green-600" : "text-gray-600"
          )}>
            ₺{Math.abs(balance).toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        )
      },
      size: 120,
    },
    {
      id: "status",
      header: "Durum",
      cell: ({ row }) => {
        const isPaid = row.original.isPaid
        const dueDate = row.original.dueDate
        const isOverdue = dueDate && parseISO(dueDate) < new Date() && !isPaid
        
        if (row.original.documentType !== "invoice") {
          return null
        }

        return (
          <div className="flex items-center gap-1">
            {isPaid ? (
              <Badge className="bg-green-100 text-green-700 border-green-200">
                <CheckCircle className="h-3 w-3 mr-1" />
                Ödendi
              </Badge>
            ) : isOverdue ? (
              <Badge className="bg-red-100 text-red-700 border-red-200">
                <AlertCircle className="h-3 w-3 mr-1" />
                Gecikmiş
              </Badge>
            ) : (
              <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
                <Clock className="h-3 w-3 mr-1" />
                Bekliyor
              </Badge>
            )}
          </div>
        )
      },
      size: 120,
    },
    {
      id: "actions",
      header: "İşlemler",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => {
              setSelectedMovement(row.original)
              setDetailsDialog(true)
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
          >
            <Printer className="h-4 w-4" />
          </Button>
        </div>
      ),
      size: 100,
    },
  ], [])

  // React Table instance
  const table = useReactTable({
    data: filteredMovements,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      grouping,
      expanded,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 20,
      },
    },
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Hareketler</h1>
          <p className="text-muted-foreground">
            Cari hesap hareketlerini görüntüleyin ve yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            İçe Aktar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Excel İndir
          </Button>
          <Button onClick={() => setNewMovementDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Hareket
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₺{stats.totalDebit.toLocaleString("tr-TR", { 
                minimumFractionDigits: 2,
                maximumFractionDigits: 2 
              })}
            </div>
            <div className="flex items-center text-xs text-red-600 mt-1">
              <TrendingDown className="h-3 w-3 mr-1" />
              <span>{stats.count} işlem</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₺{stats.totalCredit.toLocaleString("tr-TR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>Tahsilat</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-bold",
              stats.balance > 0 ? "text-green-600" : stats.balance < 0 ? "text-red-600" : "text-gray-600"
            )}>
              ₺{Math.abs(stats.balance).toLocaleString("tr-TR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.balance > 0 ? "Alacaklı" : stats.balance < 0 ? "Borçlu" : "Dengeli"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Bekleyen Ödemeler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.unpaidCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.overdue} gecikmiş
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Filtreler</CardTitle>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setDateRange({
                    from: startOfMonth(new Date()),
                    to: endOfMonth(new Date())
                  })
                  setGlobalFilter("")
                  setColumnFilters([])
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Sıfırla
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari adı, açıklama veya referans ile ara..."
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "d MMM", { locale: tr })} -{" "}
                        {format(dateRange.to, "d MMM yyyy", { locale: tr })}
                      </>
                    ) : (
                      format(dateRange.from, "d MMM yyyy", { locale: tr })
                    )
                  ) : (
                    <span>Tarih aralığı seç</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  selected={{
                    from: dateRange.from,
                    to: dateRange.to,
                  }}
                  onSelect={(range: any) => setDateRange(range || { from: undefined, to: undefined })}
                  locale={tr}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            <Select
              value={columnFilters.find(f => f.id === "type")?.value as string || "all"}
              onValueChange={(value) => {
                if (value === "all") {
                  setColumnFilters(filters => filters.filter(f => f.id !== "type"))
                } else {
                  setColumnFilters(filters => [
                    ...filters.filter(f => f.id !== "type"),
                    { id: "type", value }
                  ])
                }
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="BORC">Borç</SelectItem>
                <SelectItem value="ALACAK">Alacak</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDateRange({
                from: startOfMonth(new Date()),
                to: endOfMonth(new Date())
              })}
              className={cn(
                dateRange.from?.getMonth() === new Date().getMonth() && "bg-primary text-primary-foreground"
              )}
            >
              Bu Ay
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDateRange({
                from: startOfMonth(subMonths(new Date(), 1)),
                to: endOfMonth(subMonths(new Date(), 1))
              })}
            >
              Geçen Ay
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDateRange({
                from: new Date(new Date().getFullYear(), 0, 1),
                to: new Date(new Date().getFullYear(), 11, 31)
              })}
            >
              Bu Yıl
            </Button>
            <Separator orientation="vertical" className="h-8" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setColumnFilters(filters => [
                  ...filters.filter(f => f.id !== "isPaid"),
                  { id: "isPaid", value: false }
                ])
              }}
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              Ödenmemiş
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = new Date()
                setColumnFilters(filters => 
                  filters.filter(m => {
                    if (!m.dueDate) return true
                    return parseISO(m.dueDate) < today
                  })
                )
              }}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Gecikmiş
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} style={{ width: header.getSize() }}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} style={{ width: cell.column.getSize() }}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      Kayıt bulunamadı
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                Toplam {table.getFilteredRowModel().rows.length} kayıttan{" "}
                {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  table.getFilteredRowModel().rows.length
                )}{" "}
                arası gösteriliyor
              </span>
              {Object.keys(rowSelection).length > 0 && (
                <span className="ml-2">
                  • {Object.keys(rowSelection).length} kayıt seçildi
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={String(table.getState().pagination.pageSize)}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 kayıt</SelectItem>
                  <SelectItem value="20">20 kayıt</SelectItem>
                  <SelectItem value="50">50 kayıt</SelectItem>
                  <SelectItem value="100">100 kayıt</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                  <span className="text-sm">
                    Sayfa {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsDialog} onOpenChange={setDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Hareket Detayları</DialogTitle>
            <DialogDescription>
              {selectedMovement?.reference} numaralı hareket bilgileri
            </DialogDescription>
          </DialogHeader>
          {selectedMovement && (
            <div className="grid gap-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Tarih</Label>
                  <p className="font-medium">
                    {format(parseISO(selectedMovement.date), "dd MMMM yyyy HH:mm", { locale: tr })}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Tip</Label>
                  <Badge className={cn(
                    "mt-1",
                    selectedMovement.type === "BORC" 
                      ? "bg-red-100 text-red-700 border-red-200" 
                      : "bg-green-100 text-green-700 border-green-200"
                  )}>
                    {selectedMovement.type === "BORC" ? "Borç" : "Alacak"}
                  </Badge>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Cari Hesap</Label>
                  <p className="font-medium">{selectedMovement.cariName}</p>
                  <p className="text-sm text-muted-foreground">{selectedMovement.cariCode}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Tutar</Label>
                  <p className={cn(
                    "text-xl font-bold",
                    selectedMovement.type === "BORC" ? "text-red-600" : "text-green-600"
                  )}>
                    {selectedMovement.type === "BORC" ? "-" : "+"}₺
                    {selectedMovement.amount.toLocaleString("tr-TR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Açıklama</Label>
                  <p className="text-sm">{selectedMovement.description}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Referans</Label>
                  <p className="text-sm font-mono">{selectedMovement.reference || "-"}</p>
                </div>
                {selectedMovement.documentNumber && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Belge No</Label>
                    <p className="text-sm">{selectedMovement.documentNumber}</p>
                  </div>
                )}
                {selectedMovement.dueDate && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Vade Tarihi</Label>
                    <p className="text-sm">
                      {format(parseISO(selectedMovement.dueDate), "dd MMMM yyyy", { locale: tr })}
                    </p>
                  </div>
                )}
              </div>

              {selectedMovement.notes && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-xs text-muted-foreground">Notlar</Label>
                    <p className="text-sm mt-1 p-2 bg-muted rounded-md">
                      {selectedMovement.notes}
                    </p>
                  </div>
                </>
              )}

              <Separator />

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Oluşturulma: {format(parseISO(selectedMovement.createdAt), "dd.MM.yyyy HH:mm")}</span>
                <span>Oluşturan: {selectedMovement.createdBy || "Sistem"}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialog(false)}>
              Kapat
            </Button>
            <Button>
              <Printer className="h-4 w-4 mr-2" />
              Yazdır
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Movement Dialog */}
      <Dialog open={newMovementDialog} onOpenChange={setNewMovementDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Hareket Ekle</DialogTitle>
            <DialogDescription>
              Cari hesaba yeni bir hareket ekleyin
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Hareket Tipi</Label>
                <Select defaultValue="BORC">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BORC">Borç (Satış)</SelectItem>
                    <SelectItem value="ALACAK">Alacak (Tahsilat)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tarih</Label>
                <Input type="datetime-local" defaultValue={new Date().toISOString().slice(0, 16)} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Cari Hesap</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Cari hesap seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from(new Set(movements.map(m => m.cariName))).map(cari => (
                      <SelectItem key={cari} value={cari}>
                        {cari}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tutar</Label>
                <Input type="number" placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Belge No</Label>
                <Input placeholder="FTR-2024-0001" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Açıklama</Label>
                <Textarea placeholder="Hareket açıklaması..." rows={3} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewMovementDialog(false)}>
              İptal
            </Button>
            <Button onClick={() => setNewMovementDialog(false)}>
              <Plus className="h-4 w-4 mr-2" />
              Ekle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
