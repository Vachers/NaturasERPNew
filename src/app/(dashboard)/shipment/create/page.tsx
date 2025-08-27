"use client"

import React, { useState } from "react"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
  Info
} from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

// Form validation schema
const shipmentFormSchema = z.object({
  type: z.enum(["incoming", "outgoing"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  
  // Origin information
  originName: z.string().min(2, "Gönderici adı en az 2 karakter olmalıdır"),
  originAddress: z.string().min(5, "Gönderici adresi zorunludur"),
  originCity: z.string().min(2, "Şehir zorunludur"),
  originCountry: z.string().min(2, "Ülke zorunludur"),
  originContact: z.string().optional(),
  originPhone: z.string().optional(),
  originEmail: z.string().email().optional().or(z.literal("")),
  
  // Destination information
  destinationName: z.string().min(2, "Alıcı adı en az 2 karakter olmalıdır"),
  destinationAddress: z.string().min(5, "Alıcı adresi zorunludur"),
  destinationCity: z.string().min(2, "Şehir zorunludur"),
  destinationCountry: z.string().min(2, "Ülke zorunludur"),
  destinationContact: z.string().optional(),
  destinationPhone: z.string().optional(),
  destinationEmail: z.string().email().optional().or(z.literal("")),
  
  // Cargo information
  cargoDescription: z.string().min(3, "Kargo açıklaması zorunludur"),
  cargoWeight: z.string().optional(),
  cargoVolume: z.string().optional(),
  cargoQuantity: z.string().optional(),
  cargoValue: z.string().optional(),
  
  // Vehicle and driver (optional)
  vehiclePlate: z.string().optional(),
  vehicleType: z.string().optional(),
  driverName: z.string().optional(),
  driverPhone: z.string().optional(),
  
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
  
  const form = useForm<ShipmentFormData>({
    resolver: zodResolver(shipmentFormSchema),
    defaultValues: {
      type: "outgoing",
      priority: "medium",
      originCountry: "Türkiye",
      destinationCountry: "Türkiye",
      requiresTracking: true,
      requiresInsurance: false,
      fragile: false,
    }
  })
  
  const onSubmit = async (data: ShipmentFormData) => {
    setIsSubmitting(true)
    
    try {
      // Prepare the shipment data for API
      const shipmentData = {
        type: data.type,
        priority: data.priority,
        origin: {
          name: data.originName,
          address: data.originAddress,
          city: data.originCity,
          country: data.originCountry,
          contact: data.originContact,
          phone: data.originPhone,
          email: data.originEmail,
        },
        destination: {
          name: data.destinationName,
          address: data.destinationAddress,
          city: data.destinationCity,
          country: data.destinationCountry,
          contact: data.destinationContact,
          phone: data.destinationPhone,
          email: data.destinationEmail,
        },
        cargo: {
          description: data.cargoDescription,
          weight: data.cargoWeight ? parseFloat(data.cargoWeight) : undefined,
          volume: data.cargoVolume ? parseFloat(data.cargoVolume) : undefined,
          quantity: data.cargoQuantity ? parseInt(data.cargoQuantity) : undefined,
          value: data.cargoValue ? parseFloat(data.cargoValue) : undefined,
        },
        vehicle: data.vehiclePlate ? {
          plate: data.vehiclePlate,
          type: data.vehicleType || "Kamyon",
        } : undefined,
        driver: data.driverName ? {
          name: data.driverName,
          phone: data.driverPhone || "",
        } : undefined,
        pickupDate: data.pickupDate?.toISOString(),
        deliveryDate: data.deliveryDate?.toISOString(),
        notes: data.notes,
        metadata: {
          requiresInsurance: data.requiresInsurance,
          requiresTracking: data.requiresTracking,
          fragile: data.fragile,
        }
      }
      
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
        
        // Redirect to the appropriate page
        router.push(`/shipment/${data.type}`)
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
              <CardTitle>Sevkiyat Tipi</CardTitle>
              <CardDescription>
                Oluşturacağınız sevkiyatın tipini seçin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="incoming" id="incoming" />
                          <Label htmlFor="incoming" className="flex items-center gap-2 cursor-pointer">
                            <ArrowDownToLine className="h-4 w-4 text-blue-600" />
                            Gelen Sevkiyat
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="outgoing" id="outgoing" />
                          <Label htmlFor="outgoing" className="flex items-center gap-2 cursor-pointer">
                            <ArrowUpFromLine className="h-4 w-4 text-indigo-600" />
                            Giden Sevkiyat
                          </Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="mt-4">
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
              </div>
            </CardContent>
          </Card>
          
          {/* Main Form Tabs */}
          <Card>
            <CardContent className="p-0">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="border-b">
                  <TabsList className="grid w-full grid-cols-5 h-auto p-0 bg-transparent">
                    <TabsTrigger value="basic" className="rounded-none border-b-2 data-[state=active]:border-primary">
                      Gönderici/Alıcı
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
                  {/* Basic Information Tab */}
                  <TabsContent value="basic" className="space-y-6 mt-0">
                    <div className="grid gap-6 md:grid-cols-2">
                      {/* Origin Section */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <Building className="h-5 w-5 text-muted-foreground" />
                          {shipmentType === "incoming" ? "Gönderici Bilgileri" : "Çıkış Noktası"}
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="originName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>İsim/Firma *</FormLabel>
                              <FormControl>
                                <Input placeholder="Örn: ABC Lojistik Ltd." {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="originAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Adres *</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Detaylı adres bilgisi..."
                                  className="min-h-[80px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="originCity"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Şehir *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Örn: İstanbul" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="originCountry"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ülke *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Örn: Türkiye" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="originContact"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>İletişim Kişisi</FormLabel>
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
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="originPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Telefon</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Örn: 0212 123 45 67"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="originEmail"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>E-posta</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="email"
                                    placeholder="ornek@sirket.com"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      
                      {/* Destination Section */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <MapPin className="h-5 w-5 text-muted-foreground" />
                          {shipmentType === "incoming" ? "Alıcı Bilgileri" : "Varış Noktası"}
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="destinationName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>İsim/Firma *</FormLabel>
                              <FormControl>
                                <Input placeholder="Örn: XYZ Market" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="destinationAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Adres *</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Detaylı adres bilgisi..."
                                  className="min-h-[80px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="destinationCity"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Şehir *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Örn: Ankara" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="destinationCountry"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ülke *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Örn: Türkiye" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="destinationContact"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>İletişim Kişisi</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Örn: Mehmet Öz"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="destinationPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Telefon</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Örn: 0312 987 65 43"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="destinationEmail"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>E-posta</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="email"
                                    placeholder="alici@sirket.com"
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
                        Araç ve sürücü bilgileri opsiyoneldir. Daha sonra da eklenebilir.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <Truck className="h-5 w-5 text-muted-foreground" />
                          Araç Bilgileri
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="vehiclePlate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Araç Plakası</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Örn: 34 ABC 123"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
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
                                  <SelectItem value="Kamyon">Kamyon</SelectItem>
                                  <SelectItem value="TIR">TIR</SelectItem>
                                  <SelectItem value="Kamyonet">Kamyonet</SelectItem>
                                  <SelectItem value="Minivan">Minivan</SelectItem>
                                  <SelectItem value="Kargo">Kargo Aracı</SelectItem>
                                  <SelectItem value="Konteyner">Konteyner</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <User className="h-5 w-5 text-muted-foreground" />
                          Sürücü Bilgileri
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="driverName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sürücü Adı</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Örn: Ali Veli"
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
    </div>
  )
}
