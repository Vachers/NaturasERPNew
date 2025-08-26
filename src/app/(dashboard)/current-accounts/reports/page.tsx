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
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
  Clock,
  Mail,
  User,
  Building,
  Activity,
  BarChart3,
  LineChart,
  PieChart,
  TrendingUpIcon,
  Users,
  Package,
  Target,
  Info,
  FileSpreadsheet
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format, parseISO, startOfMonth, endOfMonth, subMonths, subDays, startOfYear, endOfYear } from "date-fns"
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

// Report types
type ReportType = "balance" | "aging" | "statement" | "summary" | "detailed" | "comparison"

interface AccountBalance {
  id: string
  accountCode: string
  accountName: string
  accountType: string
  debitTotal: number
  creditTotal: number
  balance: number
  lastActivity: string
  status: string
}

interface AgingData {
  id: string
  accountCode: string
  accountName: string
  current: number
  days30: number
  days60: number
  days90: number
  over90: number
  total: number
  percentage: number
}

// Sample data
const sampleBalances: AccountBalance[] = [
  {
    id: "1",
    accountCode: "MUS-001",
    accountName: "ABC Kimya Ltd. Şti.",
    accountType: "Müşteri",
    debitTotal: 150000,
    creditTotal: 75000,
    balance: -75000,
    lastActivity: "2024-03-20",
    status: "active"
  },
  {
    id: "2",
    accountCode: "TED-001",
    accountName: "XYZ Tekstil A.Ş.",
    accountType: "Tedarikçi",
    debitTotal: 45000,
    creditTotal: 120000,
    balance: 75000,
    lastActivity: "2024-03-18",
    status: "active"
  },
  {
    id: "3",
    accountCode: "MUS-002",
    accountName: "123 Metal San. Tic.",
    accountType: "Müşteri",
    debitTotal: 200000,
    creditTotal: 180000,
    balance: -20000,
    lastActivity: "2024-03-17",
    status: "active"
  },
  {
    id: "4",
    accountCode: "TED-002",
    accountName: "DEF Plastik Ltd.",
    accountType: "Tedarikçi",
    debitTotal: 30000,
    creditTotal: 85000,
    balance: 55000,
    lastActivity: "2024-03-15",
    status: "active"
  },
  {
    id: "5",
    accountCode: "MUS-003",
    accountName: "GHI Elektronik A.Ş.",
    accountType: "Müşteri",
    debitTotal: 95000,
    creditTotal: 45000,
    balance: -50000,
    lastActivity: "2024-03-14",
    status: "active"
  }
]

const sampleAging: AgingData[] = [
  {
    id: "1",
    accountCode: "MUS-001",
    accountName: "ABC Kimya Ltd. Şti.",
    current: 25000,
    days30: 20000,
    days60: 15000,
    days90: 10000,
    over90: 5000,
    total: 75000,
    percentage: 30
  },
  {
    id: "2",
    accountCode: "TED-001",
    accountName: "XYZ Tekstil A.Ş.",
    current: 45000,
    days30: 15000,
    days60: 10000,
    days90: 5000,
    over90: 0,
    total: 75000,
    percentage: 30
  },
  {
    id: "3",
    accountCode: "MUS-002",
    accountName: "123 Metal San. Tic.",
    current: 10000,
    days30: 5000,
    days60: 3000,
    days90: 2000,
    over90: 0,
    total: 20000,
    percentage: 8
  },
  {
    id: "4",
    accountCode: "TED-002",
    accountName: "DEF Plastik Ltd.",
    current: 30000,
    days30: 15000,
    days60: 10000,
    days90: 0,
    over90: 0,
    total: 55000,
    percentage: 22
  },
  {
    id: "5",
    accountCode: "MUS-003",
    accountName: "GHI Elektronik A.Ş.",
    current: 35000,
    days30: 10000,
    days60: 5000,
    days90: 0,
    over90: 0,
    total: 50000,
    percentage: 20
  }
]

export default function CariRaporlarPage() {
  const searchParams = useSearchParams()
  const accountId = searchParams.get("account")
  
  const [selectedReport, setSelectedReport] = useState<ReportType>("balance")
  const [balances, setBalances] = useState<AccountBalance[]>(sampleBalances)
  const [agingData, setAgingData] = useState<AgingData[]>(sampleAging)
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date())
  })
  const [accountTypeFilter, setAccountTypeFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [exportDialog, setExportDialog] = useState(false)
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([])
  
  // Table state
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState("")

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const totalDebit = balances.reduce((sum, b) => sum + b.debitTotal, 0)
    const totalCredit = balances.reduce((sum, b) => sum + b.creditTotal, 0)
    const netBalance = totalCredit - totalDebit
    const activeAccounts = balances.filter(b => b.status === "active").length
    const totalAccounts = balances.length
    
    return {
      totalDebit,
      totalCredit,
      netBalance,
      activeAccounts,
      totalAccounts,
      avgBalance: totalAccounts > 0 ? netBalance / totalAccounts : 0
    }
  }, [balances])

  // Aging summary
  const agingSummary = useMemo(() => {
    return {
      current: agingData.reduce((sum, a) => sum + a.current, 0),
      days30: agingData.reduce((sum, a) => sum + a.days30, 0),
      days60: agingData.reduce((sum, a) => sum + a.days60, 0),
      days90: agingData.reduce((sum, a) => sum + a.days90, 0),
      over90: agingData.reduce((sum, a) => sum + a.over90, 0),
      total: agingData.reduce((sum, a) => sum + a.total, 0)
    }
  }, [agingData])

  // Balance table columns
  const balanceColumns = useMemo<ColumnDef<AccountBalance>[]>(() => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      size: 40,
    },
    {
      accessorKey: "accountCode",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Hesap Kodu
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.getValue("accountCode")}</div>
      ),
      size: 120,
    },
    {
      accessorKey: "accountName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Hesap Adı
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.getValue("accountName")}</div>
          <div className="text-xs text-muted-foreground">{row.original.accountType}</div>
        </div>
      ),
      size: 250,
    },
    {
      accessorKey: "debitTotal",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Borç Toplamı
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const amount = row.getValue("debitTotal") as number
        return (
          <div className="text-right font-medium text-red-600">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "creditTotal",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Alacak Toplamı
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const amount = row.getValue("creditTotal") as number
        return (
          <div className="text-right font-medium text-green-600">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "balance",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Bakiye
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const balance = row.getValue("balance") as number
        return (
          <div className={cn(
            "text-right font-bold",
            balance > 0 ? "text-green-600" : balance < 0 ? "text-red-600" : "text-gray-600"
          )}>
            ₺{Math.abs(balance).toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            {balance !== 0 && (
              <div className="text-xs font-normal">
                {balance > 0 ? "Alacak" : "Borç"}
              </div>
            )}
          </div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "lastActivity",
      header: "Son İşlem",
      cell: ({ row }) => (
        <div className="text-sm text-muted-foreground">
          {format(parseISO(row.getValue("lastActivity")), "dd MMM yyyy", { locale: tr })}
        </div>
      ),
      size: 100,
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
            asChild
          >
            <Link href={`/current-accounts/movements?account=${row.original.id}`}>
              <Eye className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
          >
            <FileText className="h-4 w-4" />
          </Button>
        </div>
      ),
      size: 100,
    },
  ], [])

  // Aging table columns
  const agingColumns = useMemo<ColumnDef<AgingData>[]>(() => [
    {
      accessorKey: "accountCode",
      header: "Hesap Kodu",
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.getValue("accountCode")}</div>
      ),
      size: 120,
    },
    {
      accessorKey: "accountName",
      header: "Hesap Adı",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("accountName")}</div>
      ),
      size: 200,
    },
    {
      accessorKey: "current",
      header: "Vadesi Gelmemiş",
      cell: ({ row }) => {
        const amount = row.getValue("current") as number
        return amount > 0 ? (
          <div className="text-right font-medium">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        ) : (
          <div className="text-right text-muted-foreground">-</div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "days30",
      header: "1-30 Gün",
      cell: ({ row }) => {
        const amount = row.getValue("days30") as number
        return amount > 0 ? (
          <div className="text-right font-medium text-yellow-600">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        ) : (
          <div className="text-right text-muted-foreground">-</div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "days60",
      header: "31-60 Gün",
      cell: ({ row }) => {
        const amount = row.getValue("days60") as number
        return amount > 0 ? (
          <div className="text-right font-medium text-orange-600">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        ) : (
          <div className="text-right text-muted-foreground">-</div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "days90",
      header: "61-90 Gün",
      cell: ({ row }) => {
        const amount = row.getValue("days90") as number
        return amount > 0 ? (
          <div className="text-right font-medium text-red-600">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        ) : (
          <div className="text-right text-muted-foreground">-</div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "over90",
      header: "90+ Gün",
      cell: ({ row }) => {
        const amount = row.getValue("over90") as number
        return amount > 0 ? (
          <div className="text-right font-bold text-red-700">
            ₺{amount.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
        ) : (
          <div className="text-right text-muted-foreground">-</div>
        )
      },
      size: 130,
    },
    {
      accessorKey: "total",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Toplam
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const amount = row.getValue("total") as number
        const percentage = row.original.percentage
        return (
          <div className="text-right">
            <div className="font-bold">
              ₺{amount.toLocaleString("tr-TR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </div>
            <div className="text-xs text-muted-foreground">
              %{percentage}
            </div>
          </div>
        )
      },
      size: 130,
    },
  ], [])

  // React Table instance for balance report
  const balanceTable = useReactTable({
    data: balances,
    columns: balanceColumns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 20,
      },
    },
  })

  // React Table instance for aging report
  const agingTable = useReactTable({
    data: agingData,
    columns: agingColumns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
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
          <h1 className="text-3xl font-bold tracking-tight">Cari Raporlar</h1>
          <p className="text-muted-foreground">
            Cari hesap raporlarını görüntüleyin ve analiz edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline"
            onClick={() => setExportDialog(true)}
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Excel Raporu
          </Button>
          <Button variant="outline">
            <Mail className="h-4 w-4 mr-2" />
            E-posta Gönder
          </Button>
          <Button>
            <Printer className="h-4 w-4 mr-2" />
            Yazdır
          </Button>
        </div>
      </div>

      {/* Report Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Rapor Türü</CardTitle>
          <CardDescription>
            Görüntülemek istediğiniz rapor türünü seçin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedReport} onValueChange={(v) => setSelectedReport(v as ReportType)}>
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
              <TabsTrigger value="balance">Bakiye</TabsTrigger>
              <TabsTrigger value="aging">Yaşlandırma</TabsTrigger>
              <TabsTrigger value="statement">Ekstre</TabsTrigger>
              <TabsTrigger value="summary">Özet</TabsTrigger>
              <TabsTrigger value="detailed">Detaylı</TabsTrigger>
              <TabsTrigger value="comparison">Karşılaştırma</TabsTrigger>
            </TabsList>

            {/* Balance Report */}
            <TabsContent value="balance" className="space-y-6 mt-6">
              {/* Summary Cards */}
              <div className="grid gap-4 md:grid-cols-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Toplam Hesap</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{summaryStats.totalAccounts}</div>
                    <p className="text-xs text-muted-foreground">
                      {summaryStats.activeAccounts} aktif
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-red-600">
                      ₺{summaryStats.totalDebit.toLocaleString("tr-TR", { 
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0 
                      })}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-green-600">
                      ₺{summaryStats.totalCredit.toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                  </CardContent>
                </Card>
                <Card className="md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={cn(
                      "text-xl font-bold",
                      summaryStats.netBalance > 0 ? "text-green-600" : summaryStats.netBalance < 0 ? "text-red-600" : "text-gray-600"
                    )}>
                      ₺{Math.abs(summaryStats.netBalance).toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {summaryStats.netBalance > 0 ? "Alacak fazlası" : summaryStats.netBalance < 0 ? "Borç fazlası" : "Dengeli"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Ort. Bakiye</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold">
                      ₺{Math.abs(summaryStats.avgBalance).toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Filters */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Filtreler</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          placeholder="Hesap adı veya kodu ile ara..."
                          value={globalFilter}
                          onChange={(e) => setGlobalFilter(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                    </div>
                    
                    <Select
                      value={accountTypeFilter}
                      onValueChange={setAccountTypeFilter}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Hesap Tipi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        <SelectItem value="customer">Müşteri</SelectItem>
                        <SelectItem value="supplier">Tedarikçi</SelectItem>
                        <SelectItem value="both">Müşteri/Tedarikçi</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select
                      value={statusFilter}
                      onValueChange={setStatusFilter}
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Durum" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        <SelectItem value="active">Aktif</SelectItem>
                        <SelectItem value="inactive">Pasif</SelectItem>
                      </SelectContent>
                    </Select>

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
                            <span>Tarih aralığı</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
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
                  </div>
                </CardContent>
              </Card>

              {/* Balance Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        {balanceTable.getHeaderGroups().map((headerGroup) => (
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
                        {balanceTable.getRowModel().rows?.length ? (
                          balanceTable.getRowModel().rows.map((row) => (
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
                            <TableCell colSpan={balanceColumns.length} className="h-24 text-center">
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
                        Toplam {balanceTable.getFilteredRowModel().rows.length} kayıt
                      </span>
                      {Object.keys(rowSelection).length > 0 && (
                        <span className="ml-2">
                          • {Object.keys(rowSelection).length} kayıt seçildi
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => balanceTable.setPageIndex(0)}
                        disabled={!balanceTable.getCanPreviousPage()}
                      >
                        <ChevronsLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => balanceTable.previousPage()}
                        disabled={!balanceTable.getCanPreviousPage()}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center gap-1 mx-2">
                        <span className="text-sm">
                          Sayfa {balanceTable.getState().pagination.pageIndex + 1} / {balanceTable.getPageCount()}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => balanceTable.nextPage()}
                        disabled={!balanceTable.getCanNextPage()}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => balanceTable.setPageIndex(balanceTable.getPageCount() - 1)}
                        disabled={!balanceTable.getCanNextPage()}
                      >
                        <ChevronsRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Aging Report */}
            <TabsContent value="aging" className="space-y-6 mt-6">
              {/* Aging Summary */}
              <div className="grid gap-4 md:grid-cols-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Vadesi Gelmemiş</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-green-600">
                      ₺{agingSummary.current.toLocaleString("tr-TR", { 
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0 
                      })}
                    </div>
                    <Progress value={agingSummary.total > 0 ? (agingSummary.current / agingSummary.total) * 100 : 0} className="h-1 mt-2" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">1-30 Gün</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-yellow-600">
                      ₺{agingSummary.days30.toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                    <Progress value={agingSummary.total > 0 ? (agingSummary.days30 / agingSummary.total) * 100 : 0} className="h-1 mt-2" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">31-60 Gün</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-orange-600">
                      ₺{agingSummary.days60.toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                    <Progress value={agingSummary.total > 0 ? (agingSummary.days60 / agingSummary.total) * 100 : 0} className="h-1 mt-2" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">61-90 Gün</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-red-600">
                      ₺{agingSummary.days90.toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                    <Progress value={agingSummary.total > 0 ? (agingSummary.days90 / agingSummary.total) * 100 : 0} className="h-1 mt-2" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">90+ Gün</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-red-700">
                      ₺{agingSummary.over90.toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                    <Progress value={agingSummary.total > 0 ? (agingSummary.over90 / agingSummary.total) * 100 : 0} className="h-1 mt-2" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Toplam</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold">
                      ₺{agingSummary.total.toLocaleString("tr-TR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {agingData.length} hesap
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Risk Alert */}
              {agingSummary.over90 > 0 && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertTitle className="text-red-900">Yüksek Risk</AlertTitle>
                  <AlertDescription className="text-red-700">
                    90 günden fazla gecikmiş ₺{agingSummary.over90.toLocaleString("tr-TR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })} tutarında alacağınız bulunmaktadır. Tahsilat için acil önlem alınması önerilir.
                  </AlertDescription>
                </Alert>
              )}

              {/* Aging Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        {agingTable.getHeaderGroups().map((headerGroup) => (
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
                        {agingTable.getRowModel().rows?.length ? (
                          agingTable.getRowModel().rows.map((row) => (
                            <TableRow key={row.id}>
                              {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id} style={{ width: cell.column.getSize() }}>
                                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={agingColumns.length} className="h-24 text-center">
                              Kayıt bulunamadı
                            </TableCell>
                          </TableRow>
                        )}
                        {/* Summary Row */}
                        <TableRow className="bg-muted/50 font-bold">
                          <TableCell colSpan={2}>Toplam</TableCell>
                          <TableCell className="text-right">
                            ₺{agingSummary.current.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </TableCell>
                          <TableCell className="text-right text-yellow-600">
                            ₺{agingSummary.days30.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </TableCell>
                          <TableCell className="text-right text-orange-600">
                            ₺{agingSummary.days60.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </TableCell>
                          <TableCell className="text-right text-red-600">
                            ₺{agingSummary.days90.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </TableCell>
                          <TableCell className="text-right text-red-700">
                            ₺{agingSummary.over90.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </TableCell>
                          <TableCell className="text-right">
                            ₺{agingSummary.total.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Other Report Types - Placeholder */}
            <TabsContent value="statement" className="mt-6">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Ekstre Raporu</AlertTitle>
                <AlertDescription>
                  Seçilen cari hesabın detaylı hareketlerini gösterir. Sol menüden bir cari hesap seçerek ekstre raporunu görüntüleyebilirsiniz.
                </AlertDescription>
              </Alert>
            </TabsContent>

            <TabsContent value="summary" className="mt-6">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Özet Raporu</AlertTitle>
                <AlertDescription>
                  Cari hesapların özet bilgilerini ve istatistiklerini içerir.
                </AlertDescription>
              </Alert>
            </TabsContent>

            <TabsContent value="detailed" className="mt-6">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Detaylı Rapor</AlertTitle>
                <AlertDescription>
                  Tüm cari hesap hareketlerinin detaylı listesini içerir.
                </AlertDescription>
              </Alert>
            </TabsContent>

            <TabsContent value="comparison" className="mt-6">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Karşılaştırma Raporu</AlertTitle>
                <AlertDescription>
                  Dönemler arası karşılaştırmalı cari hesap analizlerini gösterir.
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Export Dialog */}
      <Dialog open={exportDialog} onOpenChange={setExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excel Raporu Oluştur</DialogTitle>
            <DialogDescription>
              Rapor ayarlarını seçin ve Excel dosyası olarak indirin
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Rapor Türü</Label>
              <Select defaultValue={selectedReport}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="balance">Bakiye Raporu</SelectItem>
                  <SelectItem value="aging">Yaşlandırma Raporu</SelectItem>
                  <SelectItem value="statement">Ekstre</SelectItem>
                  <SelectItem value="summary">Özet</SelectItem>
                  <SelectItem value="detailed">Detaylı</SelectItem>
                  <SelectItem value="comparison">Karşılaştırma</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tarih Aralığı</Label>
              <div className="flex gap-2">
                <Input type="date" />
                <Input type="date" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Dahil Edilecek Alanlar</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="includeBalance" defaultChecked />
                  <label htmlFor="includeBalance" className="text-sm">
                    Bakiye bilgileri
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="includeMovements" defaultChecked />
                  <label htmlFor="includeMovements" className="text-sm">
                    Hareket detayları
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="includeContact" />
                  <label htmlFor="includeContact" className="text-sm">
                    İletişim bilgileri
                  </label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportDialog(false)}>
              İptal
            </Button>
            <Button onClick={() => setExportDialog(false)}>
              <Download className="h-4 w-4 mr-2" />
              Excel İndir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
