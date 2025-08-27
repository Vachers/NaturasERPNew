"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"
import {
  ArrowLeft,
  Save,
  Send,
  Package,
  Truck,
  User,
  Building,
  MapPin,
  Phone,
  Mail,
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle,
  Loader2,
  FileText,
  DollarSign,
  Weight,
  Ruler3,
  Hash,
  ArrowUpFromLine,
  ArrowDownToLine,
  Info,
  Search,
  Plus,
  RefreshCw,
  Warehouse,
  CreditCard,
  Check,
  X,
  ArrowLeftRight,
  Undo,
  PackagePlus
} from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

// Types
interface Account {
  id: string
  code: string
  name: string
  type: "customer" | "supplier"
  taxNumber: string
  address: string
  city: string
  country: string
  phone: string
  email: string
  contact: string
}

interface Warehouse {
  id: string
  code: string
  name: string
  type: string
  isCustomerWarehouse: boolean
  customerId?: string
  address: string
  city: string
  capacity: number
  currentStock: number
  manager: string
  phone: string
}

interface Transporter {
  id: string
  truckPlate: string
  trailerPlate: string | null
  driverName: string
  driverTC: string
  driverPhone: string
  vehicleType: string
  logisticsCompany: string
  taxNumber: string | null
  createdAt: string
  lastUsed: string
  totalShipments: number
}

// Form validation schema
const shipmentFormSchema = z.object({
  type: z.enum(["incoming", "outgoing", "transfer", "return", "consignment"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  
  // Account selection
  originAccountId: z.string().min(1, "Gönderici cari hesap seçimi zorunludur"),
  destinationAccountId: z.string().min(1, "Alıcı cari hesap seçimi zorunludur"),
  
  // Warehouse selection
  originWarehouseId: z.string().min(1, "Çıkış deposu seçimi zorunludur"),
  destinationWarehouseId: z.string().min(1, "Giriş deposu seçimi zorunludur"),
  isCustomerWarehouse: z.boolean().default(false),
  
  // Cargo information
  cargoDescription: z.string().min(3, "Kargo açıklaması zorunludur"),
  cargoWeight: z.string().optional(),
  cargoVolume: z.string().optional(),
  cargoQuantity: z.string().optional(),
  cargoValue: z.string().optional(),
  
  // Transport information
  truckPlate: z.string().optional(),
  trailerPlate: z.string().optional(),
  driverName: z.string().optional(),
  driverTC: z.string().optional(),
  driverPhone: z.string().optional(),
  vehicleType: z.string().optional(),
  logisticsCompany: z.string().optional(),
  logisticsTaxNumber: z.string().optional(),
  
  // Dates
  pickupDate: z.date().optional(),
  deliveryDate: z.date().optional(),
  
  // Additional
  notes: z.string().optional(),
  requiresInsurance: z.boolean().default(false),
  requiresTracking: z.boolean().default(true),
  fragile: z.boolean().default(false),
})

type ShipmentFormData = z.infer<typeof shipmentFormSchema>

export default function CreateShipmentPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState("basic")
  
  // Data states
  const [accounts, setAccounts] = useState<Account[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [transporters, setTransporters] = useState<Transporter[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(false)
  const [loadingWarehouses, setLoadingWarehouses] = useState(false)
  const [searchingTransporter, setSearchingTransporter] = useState(false)
  const [foundTransporter, setFoundTransporter] = useState<Transporter | null>(null)
  const [showNewTransporterDialog, setShowNewTransporterDialog] = useState(false)
  
  // Account and Warehouse selection states
  const [originAccountOpen, setOriginAccountOpen] = useState(false)
  const [destinationAccountOpen, setDestinationAccountOpen] = useState(false)
  const [originWarehouseOpen, setOriginWarehouseOpen] = useState(false)
  const [destinationWarehouseOpen, setDestinationWarehouseOpen] = useState(false)
  
  const form = useForm<ShipmentFormData>({
    resolver: zodResolver(shipmentFormSchema),
    defaultValues: {
      type: "outgoing",
      priority: "medium",
      requiresTracking: true,
      requiresInsurance: false,
      fragile: false,
      isCustomerWarehouse: false,
    }
  })
  
  // Load accounts
  useEffect(() => {
    loadAccounts()
    loadWarehouses()
  }, [])
  
  const loadAccounts = async () => {
    setLoadingAccounts(true)
    try {
      const response = await fetch('/api/shipments-mock?dataType=accounts')
      const result = await response.json()
      if (result.success) {
        setAccounts(result.data || [])
      }
    } catch (error) {
      console.error('Failed to load accounts:', error)
    } finally {
      setLoadingAccounts(false)
    }
  }
  
  const loadWarehouses = async () => {
    setLoadingWarehouses(true)
    try {
      const response = await fetch('/api/shipments-mock?dataType=warehouses')
      const result = await response.json()
      if (result.success) {
        setWarehouses(result.data || [])
      }
    } catch (error) {
      console.error('Failed to load warehouses:', error)
    } finally {
      setLoadingWarehouses(false)
    }
  }
  
  // Search transporter by plate
  const searchTransporter = async (plate: string) => {
    if (!plate || plate.length < 3) return
    
    setSearchingTransporter(true)
    try {
      const response = await fetch(`/api/shipments-mock?dataType=transporters&truckPlate=${encodeURIComponent(plate)}`)
      const result = await response.json()
      
      if (result.success && result.found) {
        setFoundTransporter(result.data)
        // Auto-fill form fields
        form.setValue('trailerPlate', result.data.trailerPlate || '')
        form.setValue('driverName', result.data.driverName)
        form.setValue('driverTC', result.data.driverTC)
        form.setValue('driverPhone', result.data.driverPhone)
        form.setValue('vehicleType', result.data.vehicleType)
        form.setValue('logisticsCompany', result.data.logisticsCompany)
        form.setValue('logisticsTaxNumber', result.data.taxNumber || '')
        
        toast({
          title: "Nakliyeci Bulundu",
          description: `${result.data.driverName} - ${result.data.logisticsCompany}`,
        })
      } else {
        setFoundTransporter(null)
        setShowNewTransporterDialog(true)
      }
    } catch (error) {
      console.error('Failed to search transporter:', error)
    } finally {
      setSearchingTransporter(false)
    }
  }
  
  const onSubmit = async (data: ShipmentFormData) => {
    setIsSubmitting(true)
    
    try {
      // Get selected account and warehouse details
      const originAccount = accounts.find(a => a.id === data.originAccountId)
      const destinationAccount = accounts.find(a => a.id === data.destinationAccountId)
      const originWarehouse = warehouses.find(w => w.id === data.originWarehouseId)
      const destinationWarehouse = warehouses.find(w => w.id === data.destinationWarehouseId)
      
      // Check if destination is customer warehouse
      if (data.isCustomerWarehouse && destinationWarehouse?.isCustomerWarehouse) {
        toast({
          title: "Uyarı",
          description: "Müşteri deposuna gönderilen ürünlerde stok kontrolü yapılamayacaktır.",
          variant: "default",
        })
      }
      
      // Prepare shipment data
      const shipmentData = {
        type: data.type,
        priority: data.priority,
        origin: {
          accountId: data.originAccountId,
          accountName: originAccount?.name,
          warehouseId: data.originWarehouseId,
          warehouseName: originWarehouse?.name,
          address: originWarehouse?.address || originAccount?.address,
          city: originWarehouse?.city || originAccount?.city,
          country: originAccount?.country || "Türkiye",
          contact: originAccount?.contact,
          phone: originAccount?.phone,
          email: originAccount?.email,
        },
        destination: {
          accountId: data.destinationAccountId,
          accountName: destinationAccount?.name,
          warehouseId: data.destinationWarehouseId,
          warehouseName: destinationWarehouse?.name,
          address: destinationWarehouse?.address || destinationAccount?.address,
          city: destinationWarehouse?.city || destinationAccount?.city,
          country: destinationAccount?.country || "Türkiye",
          contact: destinationAccount?.contact,
          phone: destinationAccount?.phone,
          email: destinationAccount?.email,
          isCustomerWarehouse: data.isCustomerWarehouse,
        },
        cargo: {
          description: data.cargoDescription,
          weight: data.cargoWeight ? parseFloat(data.cargoWeight) : undefined,
          volume: data.cargoVolume ? parseFloat(data.cargoVolume) : undefined,
          quantity: data.cargoQuantity ? parseInt(data.cargoQuantity) : undefined,
          value: data.cargoValue ? parseFloat(data.cargoValue) : undefined,
        },
        transport: {
          truckPlate: data.truckPlate,
          trailerPlate: data.trailerPlate,
          driverName: data.driverName,
          driverTC: data.driverTC,
          driverPhone: data.driverPhone,
          vehicleType: data.vehicleType,
          logisticsCompany: data.logisticsCompany,
          logisticsTaxNumber: data.logisticsTaxNumber,
        },
        pickupDate: data.pickupDate?.toISOString(),
        deliveryDate: data.deliveryDate?.toISOString(),
        notes: data.notes,
        metadata: {
          requiresInsurance: data.requiresInsurance,
          requiresTracking: data.requiresTracking,
          fragile: data.fragile,
        }
      }
      
      // Generate shipment number based on type
      const typePrefix = {
        incoming: 'GEL',
        outgoing: 'GID',
        transfer: 'TRN',
        return: 'IAD',
        consignment: 'KON'
      }[data.type]
      
      const response = await fetch("/api/shipments-mock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(shipmentData),
      })
      
      const result = await response.json()
      
      if (result.success) {
        toast({
          title: "Başarılı!",
          description: `Sevkiyat ${result.data.shipmentNumber} numarası ile oluşturuldu.`,
        })
        
        // Save new transporter if needed
        if (data.truckPlate && !foundTransporter) {
          // In a real app, this would save to database
          console.log('New transporter to save:', {
            truckPlate: data.truckPlate,
            trailerPlate: data.trailerPlate,
            driverName: data.driverName,
            driverTC: data.driverTC,
            driverPhone: data.driverPhone,
            vehicleType: data.vehicleType,
            logisticsCompany: data.logisticsCompany,
            logisticsTaxNumber: data.logisticsTaxNumber,
          })
        }
        
        // Redirect based on type
        const redirectPath = {
          incoming: '/shipment/incoming',
          outgoing: '/shipment/outgoing',
          transfer: '/shipment/lists',
          return: '/shipment/lists',
          consignment: '/shipment/lists'
        }[data.type]
        
        router.push(redirectPath)
      } else {
        throw new Error(result.message || "Sevkiyat oluşturulamadı")
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sevkiyat oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const shipmentType = form.watch("type")
  const selectedOriginAccount = accounts.find(a => a.id === form.watch("originAccountId"))
  const selectedDestinationAccount = accounts.find(a => a.id === form.watch("destinationAccountId"))
  const selectedOriginWarehouse = warehouses.find(w => w.id === form.watch("originWarehouseId"))
  const selectedDestinationWarehouse = warehouses.find(w => w.id === form.watch("destinationWarehouseId"))
  
  // Get shipment type icon and color
  const getShipmentTypeIcon = (type: string) => {
    switch (type) {
      case 'incoming':
        return <ArrowDownToLine className="h-4 w-4 text-blue-600" />
      case 'outgoing':
        return <ArrowUpFromLine className="h-4 w-4 text-indigo-600" />
      case 'transfer':
        return <ArrowLeftRight className="h-4 w-4 text-green-600" />
      case 'return':
        return <Undo className="h-4 w-4 text-orange-600" />
      case 'consignment':
        return <PackagePlus className="h-4 w-4 text-purple-600" />
      default:
        return <Package className="h-4 w-4" />
    }
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Yeni Sevkiyat Oluştur</h1>
            <p className="text-muted-foreground">
              Detaylı sevkiyat bilgilerini girerek yeni bir sevkiyat oluşturun
            </p>
          </div>
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Shipment Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Sevkiyat Tipi ve Öncelik</CardTitle>
              <CardDescription>
                Oluşturacağınız sevkiyatın tipini ve önceliğini seçin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sevkiyat Tipi</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="incoming" id="incoming" />
                          <Label htmlFor="incoming" className="flex items-center gap-2 cursor-pointer">
                            <ArrowDownToLine className="h-4 w-4 text-blue-600" />
                            Gelen
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="outgoing" id="outgoing" />
                          <Label htmlFor="outgoing" className="flex items-center gap-2 cursor-pointer">
                            <ArrowUpFromLine className="h-4 w-4 text-indigo-600" />
                            Giden
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="transfer" id="transfer" />
                          <Label htmlFor="transfer" className="flex items-center gap-2 cursor-pointer">
                            <ArrowLeftRight className="h-4 w-4 text-green-600" />
                            Transfer
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="return" id="return" />
                          <Label htmlFor="return" className="flex items-center gap-2 cursor-pointer">
                            <Undo className="h-4 w-4 text-orange-600" />
                            İade
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="consignment" id="consignment" />
                          <Label htmlFor="consignment" className="flex items-center gap-2 cursor-pointer">
                            <PackagePlus className="h-4 w-4 text-purple-600" />
                            Konsinye
                          </Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Öncelik</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Öncelik seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-gray-400" />
                            Düşük
                          </div>
                        </SelectItem>
                        <SelectItem value="medium">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-blue-500" />
                            Normal
                          </div>
                        </SelectItem>
                        <SelectItem value="high">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-orange-500" />
                            Yüksek
                          </div>
                        </SelectItem>
                        <SelectItem value="urgent">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-red-500" />
                            Acil
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          {/* Main Form Tabs */}
          <Card>
            <CardContent className="p-0">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="border-b">
                  <TabsList className="grid w-full grid-cols-5 h-auto p-0 bg-transparent">
                    <TabsTrigger value="basic" className="rounded-none border-b-2 data-[state=active]:border-primary">
                      Cari/Depo
                    </TabsTrigger>
                    <TabsTrigger value="cargo" className="rounded-none border-b-2 data-[state=active]:border-primary">
                      Kargo Bilgileri
                    </TabsTrigger>
                    <TabsTrigger value="transport" className="rounded-none border-b-2 data-[state=active]:border-primary">
                      Taşıma
                    </TabsTrigger>
                    <TabsTrigger value="dates" className="rounded-none border-b-2 data-[state=active]:border-primary">
                      Tarihler
                    </TabsTrigger>
                    <TabsTrigger value="additional" className="rounded-none border-b-2 data-[state=active]:border-primary">
                      Ek Bilgiler
                    </TabsTrigger>
                  </TabsList>
                </div>
                
                <div className="p-6">
                  {/* Basic Information Tab - Account and Warehouse Selection */}
                  <TabsContent value="basic" className="space-y-6 mt-0">
                    <div className="grid gap-6 md:grid-cols-2">
                      {/* Origin Section */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <Building className="h-5 w-5 text-muted-foreground" />
                          {shipmentType === "incoming" ? "Gönderici" : "Çıkış Noktası"}
                        </div>
                        
                        {/* Origin Account Selection */}
                        <FormField
                          control={form.control}
                          name="originAccountId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cari Hesap *</FormLabel>
                              <Popover open={originAccountOpen} onOpenChange={setOriginAccountOpen}>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={cn(
                                        "w-full justify-between",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value
                                        ? accounts.find((account) => account.id === field.value)?.name
                                        : "Cari hesap seçin..."}
                                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0">
                                  <Command>
                                    <CommandInput placeholder="Cari hesap ara..." />
                                    <CommandEmpty>Cari hesap bulunamadı.</CommandEmpty>
                                    <CommandGroup>
                                      {loadingAccounts ? (
                                        <CommandItem>Yükleniyor...</CommandItem>
                                      ) : (
                                        accounts
                                          .filter(a => shipmentType === "incoming" ? a.type === "supplier" : true)
                                          .map((account) => (
                                            <CommandItem
                                              key={account.id}
                                              value={account.id}
                                              onSelect={() => {
                                                form.setValue("originAccountId", account.id)
                                                setOriginAccountOpen(false)
                                              }}
                                            >
                                              <Check
                                                className={cn(
                                                  "mr-2 h-4 w-4",
                                                  field.value === account.id ? "opacity-100" : "opacity-0"
                                                )}
                                              />
                                              <div>
                                                <div className="font-medium">{account.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                  {account.code} - {account.city}
                                                </div>
                                              </div>
                                            </CommandItem>
                                          ))
                                      )}
                                    </CommandGroup>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Show selected account details */}
                        {selectedOriginAccount && (
                          <div className="rounded-lg border p-3 text-sm space-y-1">
                            <div className="font-medium">{selectedOriginAccount.name}</div>
                            <div className="text-muted-foreground">{selectedOriginAccount.address}</div>
                            <div className="text-muted-foreground">{selectedOriginAccount.city}</div>
                            {selectedOriginAccount.contact && (
                              <div className="text-muted-foreground">İletişim: {selectedOriginAccount.contact}</div>
                            )}
                          </div>
                        )}
                        
                        {/* Origin Warehouse Selection */}
                        <FormField
                          control={form.control}
                          name="originWarehouseId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Çıkış Deposu *</FormLabel>
                              <Popover open={originWarehouseOpen} onOpenChange={setOriginWarehouseOpen}>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={cn(
                                        "w-full justify-between",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value
                                        ? warehouses.find((warehouse) => warehouse.id === field.value)?.name
                                        : "Depo seçin..."}
                                      <Warehouse className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0">
                                  <Command>
                                    <CommandInput placeholder="Depo ara..." />
                                    <CommandEmpty>Depo bulunamadı.</CommandEmpty>
                                    <CommandGroup>
                                      {loadingWarehouses ? (
                                        <CommandItem>Yükleniyor...</CommandItem>
                                      ) : (
                                        warehouses
                                          .filter(w => !w.isCustomerWarehouse)
                                          .map((warehouse) => (
                                            <CommandItem
                                              key={warehouse.id}
                                              value={warehouse.id}
                                              onSelect={() => {
                                                form.setValue("originWarehouseId", warehouse.id)
                                                setOriginWarehouseOpen(false)
                                              }}
                                            >
                                              <Check
                                                className={cn(
                                                  "mr-2 h-4 w-4",
                                                  field.value === warehouse.id ? "opacity-100" : "opacity-0"
                                                )}
                                              />
                                              <div>
                                                <div className="font-medium">{warehouse.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                  {warehouse.code} - Kapasite: {warehouse.currentStock}/{warehouse.capacity}
                                                </div>
                                              </div>
                                            </CommandItem>
                                          ))
                                      )}
                                    </CommandGroup>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Show selected warehouse details */}
                        {selectedOriginWarehouse && (
                          <div className="rounded-lg border p-3 text-sm space-y-1">
                            <div className="font-medium">{selectedOriginWarehouse.name}</div>
                            <div className="text-muted-foreground">{selectedOriginWarehouse.address}</div>
                            <div className="text-muted-foreground">
                              Stok: {selectedOriginWarehouse.currentStock} / {selectedOriginWarehouse.capacity}
                            </div>
                            {selectedOriginWarehouse.manager && (
                              <div className="text-muted-foreground">Müdür: {selectedOriginWarehouse.manager}</div>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {/* Destination Section */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <MapPin className="h-5 w-5 text-muted-foreground" />
                          {shipmentType === "incoming" ? "Alıcı" : "Varış Noktası"}
                        </div>
                        
                        {/* Destination Account Selection */}
                        <FormField
                          control={form.control}
                          name="destinationAccountId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cari Hesap *</FormLabel>
                              <Popover open={destinationAccountOpen} onOpenChange={setDestinationAccountOpen}>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={cn(
                                        "w-full justify-between",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value
                                        ? accounts.find((account) => account.id === field.value)?.name
                                        : "Cari hesap seçin..."}
                                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0">
                                  <Command>
                                    <CommandInput placeholder="Cari hesap ara..." />
                                    <CommandEmpty>Cari hesap bulunamadı.</CommandEmpty>
                                    <CommandGroup>
                                      {loadingAccounts ? (
                                        <CommandItem>Yükleniyor...</CommandItem>
                                      ) : (
                                        accounts
                                          .filter(a => shipmentType === "outgoing" ? a.type === "customer" : true)
                                          .map((account) => (
                                            <CommandItem
                                              key={account.id}
                                              value={account.id}
                                              onSelect={() => {
                                                form.setValue("destinationAccountId", account.id)
                                                setDestinationAccountOpen(false)
                                              }}
                                            >
                                              <Check
                                                className={cn(
                                                  "mr-2 h-4 w-4",
                                                  field.value === account.id ? "opacity-100" : "opacity-0"
                                                )}
                                              />
                                              <div>
                                                <div className="font-medium">{account.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                  {account.code} - {account.city}
                                                </div>
                                              </div>
                                            </CommandItem>
                                          ))
                                      )}
                                    </CommandGroup>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Show selected account details */}
                        {selectedDestinationAccount && (
                          <div className="rounded-lg border p-3 text-sm space-y-1">
                            <div className="font-medium">{selectedDestinationAccount.name}</div>
                            <div className="text-muted-foreground">{selectedDestinationAccount.address}</div>
                            <div className="text-muted-foreground">{selectedDestinationAccount.city}</div>
                            {selectedDestinationAccount.contact && (
                              <div className="text-muted-foreground">İletişim: {selectedDestinationAccount.contact}</div>
                            )}
                          </div>
                        )}
                        
                        {/* Destination Warehouse Selection */}
                        <FormField
                          control={form.control}
                          name="destinationWarehouseId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Giriş Deposu *</FormLabel>
                              <Popover open={destinationWarehouseOpen} onOpenChange={setDestinationWarehouseOpen}>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={cn(
                                        "w-full justify-between",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value
                                        ? warehouses.find((warehouse) => warehouse.id === field.value)?.name
                                        : "Depo seçin..."}
                                      <Warehouse className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0">
                                  <Command>
                                    <CommandInput placeholder="Depo ara..." />
                                    <CommandEmpty>Depo bulunamadı.</CommandEmpty>
                                    <CommandGroup>
                                      {loadingWarehouses ? (
                                        <CommandItem>Yükleniyor...</CommandItem>
                                      ) : (
                                        warehouses.map((warehouse) => (
                                          <CommandItem
                                            key={warehouse.id}
                                            value={warehouse.id}
                                            onSelect={() => {
                                              form.setValue("destinationWarehouseId", warehouse.id)
                                              form.setValue("isCustomerWarehouse", warehouse.isCustomerWarehouse)
                                              setDestinationWarehouseOpen(false)
                                            }}
                                          >
                                            <Check
                                              className={cn(
                                                "mr-2 h-4 w-4",
                                                field.value === warehouse.id ? "opacity-100" : "opacity-0"
                                              )}
                                            />
                                            <div>
                                              <div className="font-medium">
                                                {warehouse.name}
                                                {warehouse.isCustomerWarehouse && (
                                                  <Badge variant="secondary" className="ml-2 text-xs">Müşteri</Badge>
                                                )}
                                              </div>
                                              <div className="text-xs text-muted-foreground">
                                                {warehouse.code} - Kapasite: {warehouse.currentStock}/{warehouse.capacity}
                                              </div>
                                            </div>
                                          </CommandItem>
                                        ))
                                      )}
                                    </CommandGroup>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Show selected warehouse details */}
                        {selectedDestinationWarehouse && (
                          <div className="rounded-lg border p-3 text-sm space-y-1">
                            <div className="font-medium">
                              {selectedDestinationWarehouse.name}
                              {selectedDestinationWarehouse.isCustomerWarehouse && (
                                <Badge variant="secondary" className="ml-2 text-xs">Müşteri Deposu</Badge>
                              )}
                            </div>
                            <div className="text-muted-foreground">{selectedDestinationWarehouse.address}</div>
                            <div className="text-muted-foreground">
                              Stok: {selectedDestinationWarehouse.currentStock} / {selectedDestinationWarehouse.capacity}
                            </div>
                            {selectedDestinationWarehouse.manager && (
                              <div className="text-muted-foreground">Müdür: {selectedDestinationWarehouse.manager}</div>
                            )}
                          </div>
                        )}
                        
                        {/* Customer Warehouse Warning */}
                        {form.watch("isCustomerWarehouse") && (
                          <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Müşteri Deposu</AlertTitle>
                            <AlertDescription>
                              Bu depo bir müşteri deposudur. Müşteri depolarında stok kontrolleri yapılamayacaktır.
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                  
                  {/* Cargo Information Tab */}
                  <TabsContent value="cargo" className="space-y-6 mt-0">
                    <div className="grid gap-6">
                      <FormField
                        control={form.control}
                        name="cargoDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Kargo Açıklaması *</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Kargo içeriği hakkında detaylı açıklama..."
                                className="min-h-[100px]"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Taşınacak ürünlerin detaylı açıklamasını girin
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <FormField
                          control={form.control}
                          name="cargoWeight"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <div className="flex items-center gap-2">
                                  <Weight className="h-4 w-4" />
                                  Ağırlık (kg)
                                </div>
                              </FormLabel>
                              <FormControl>
                                <Input 
                                  type="number"
                                  placeholder="Örn: 1500"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="cargoVolume"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <div className="flex items-center gap-2">
                                  <Ruler3 className="h-4 w-4" />
                                  Hacim (m³)
                                </div>
                              </FormLabel>
                              <FormControl>
                                <Input 
                                  type="number"
                                  placeholder="Örn: 25"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="cargoQuantity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <div className="flex items-center gap-2">
                                  <Hash className="h-4 w-4" />
                                  Adet/Koli
                                </div>
                              </FormLabel>
                              <FormControl>
                                <Input 
                                  type="number"
                                  placeholder="Örn: 100"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="cargoValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <div className="flex items-center gap-2">
                                  <DollarSign className="h-4 w-4" />
                                  Değer (₺)
                                </div>
                              </FormLabel>
                              <FormControl>
                                <Input 
                                  type="number"
                                  placeholder="Örn: 50000"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertTitle>Kargo Özellikleri</AlertTitle>
                        <AlertDescription>
                          <div className="flex flex-wrap gap-4 mt-2">
                            <FormField
                              control={form.control}
                              name="fragile"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2">
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormLabel className="cursor-pointer !mt-0">
                                    Kırılabilir
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="requiresInsurance"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2">
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormLabel className="cursor-pointer !mt-0">
                                    Sigorta Gerekli
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="requiresTracking"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2">
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormLabel className="cursor-pointer !mt-0">
                                    Takip Edilsin
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                          </div>
                        </AlertDescription>
                      </Alert>
                    </div>
                  </TabsContent>
                  
                  {/* Transport Tab */}
                  <TabsContent value="transport" className="space-y-6 mt-0">
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Taşıma Bilgileri</AlertTitle>
                      <AlertDescription>
                        Çekici plakasını girerek daha önce kayıtlı nakliyeci bilgilerini otomatik getirebilirsiniz.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="grid gap-6">
                      {/* Truck Plate with Search */}
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="truckPlate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Çekici Plakası</FormLabel>
                              <div className="flex gap-2">
                                <FormControl>
                                  <Input 
                                    placeholder="Örn: 34 ABC 123"
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e)
                                      // Clear found transporter if plate changes
                                      if (foundTransporter) {
                                        setFoundTransporter(null)
                                      }
                                    }}
                                  />
                                </FormControl>
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => searchTransporter(field.value || '')}
                                  disabled={!field.value || searchingTransporter}
                                >
                                  {searchingTransporter ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Search className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                              <FormMessage />
                              {foundTransporter && (
                                <div className="text-sm text-green-600 flex items-center gap-1 mt-1">
                                  <CheckCircle className="h-3 w-3" />
                                  Nakliyeci bilgileri otomatik dolduruldu
                                </div>
                              )}
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="trailerPlate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Dorse Plakası</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Örn: 34 TR 456"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      {/* Driver Information */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <User className="h-5 w-5 text-muted-foreground" />
                          Sürücü Bilgileri
                        </div>
                        
                        <div className="grid gap-4 md:grid-cols-3">
                          <FormField
                            control={form.control}
                            name="driverName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Sürücü Adı Soyadı</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Örn: Ahmet Yılmaz"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="driverTC"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>TC Kimlik No</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="11 haneli TC No"
                                    maxLength={11}
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="driverPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Sürücü Telefonu</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Örn: 0555 123 45 67"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      
                      {/* Vehicle and Logistics Information */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <Truck className="h-5 w-5 text-muted-foreground" />
                          Araç ve Lojistik Bilgileri
                        </div>
                        
                        <div className="grid gap-4 md:grid-cols-3">
                          <FormField
                            control={form.control}
                            name="vehicleType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Araç Tipi</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Araç tipi seçin" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Tenteli TIR">Tenteli TIR</SelectItem>
                                    <SelectItem value="Sal Dorse">Sal Dorse</SelectItem>
                                    <SelectItem value="Damper">Damper</SelectItem>
                                    <SelectItem value="Frigo">Frigorifik</SelectItem>
                                    <SelectItem value="Lowbed">Lowbed</SelectItem>
                                    <SelectItem value="Tanker">Tanker</SelectItem>
                                    <SelectItem value="Konteyner">Konteyner</SelectItem>
                                    <SelectItem value="Kamyon">Kamyon</SelectItem>
                                    <SelectItem value="Kamyonet">Kamyonet</SelectItem>
                                    <SelectItem value="Minivan">Minivan</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="logisticsCompany"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Lojistik Firması</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Örn: Hızlı Nakliyat A.Ş."
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="logisticsTaxNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Vergi No</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="10 haneli vergi no"
                                    maxLength={10}
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  {/* Dates Tab */}
                  <TabsContent value="dates" className="space-y-6 mt-0">
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="pickupDate"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Yükleme Tarihi</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "dd MMMM yyyy", { locale: tr })
                                    ) : (
                                      <span>Tarih seçin</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date(new Date().setHours(0, 0, 0, 0))
                                  }
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormDescription>
                              Kargonun yükleneceği tarih
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="deliveryDate"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Teslim Tarihi</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "dd MMMM yyyy", { locale: tr })
                                    ) : (
                                      <span>Tarih seçin</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date(new Date().setHours(0, 0, 0, 0))
                                  }
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormDescription>
                              Planlanan teslim tarihi
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {form.watch("pickupDate") && form.watch("deliveryDate") && (
                      <Alert>
                        <CalendarIcon className="h-4 w-4" />
                        <AlertTitle>Tahmini Süre</AlertTitle>
                        <AlertDescription>
                          {(() => {
                            const pickup = form.watch("pickupDate")
                            const delivery = form.watch("deliveryDate")
                            if (pickup && delivery) {
                              const days = Math.ceil((delivery.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24))
                              return `Teslimat süresi: ${days} gün`
                            }
                            return ""
                          })()}
                        </AlertDescription>
                      </Alert>
                    )}
                  </TabsContent>
                  
                  {/* Additional Information Tab */}
                  <TabsContent value="additional" className="space-y-6 mt-0">
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notlar</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Sevkiyat ile ilgili özel notlar, talimatlar veya dikkat edilmesi gereken hususlar..."
                              className="min-h-[150px]"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Bu notlar sevkiyat sürecinde görevli personel tarafından görülebilir
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>
          
          {/* Form Actions */}
          <Card>
            <CardContent className="flex items-center justify-between pt-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                * ile işaretli alanlar zorunludur
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={isSubmitting}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Oluşturuluyor...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Sevkiyat Oluştur
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
      
      {/* New Transporter Dialog */}
      <Dialog open={showNewTransporterDialog} onOpenChange={setShowNewTransporterDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Nakliyeci</DialogTitle>
            <DialogDescription>
              Bu plaka sistemde kayıtlı değil. Yeni nakliyeci olarak kaydedilecektir.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <div className="text-sm">
              <strong>Çekici Plakası:</strong> {form.watch("truckPlate")}
            </div>
            <div className="text-sm text-muted-foreground">
              Form doldurulduktan sonra bu nakliyeci bilgileri otomatik olarak kaydedilecektir.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewTransporterDialog(false)}>
              Anladım
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
