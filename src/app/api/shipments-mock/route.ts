import { NextRequest, NextResponse } from 'next/server'

// Mock data for accounts (Cari Hesaplar)
const mockAccounts = [
  {
    id: "acc-1",
    code: "120.01.001",
    name: "ABC Lojistik Ltd. Şti.",
    type: "customer",
    taxNumber: "1234567890",
    address: "Sanayi Mah. Lojistik Cad. No:45",
    city: "İstanbul",
    country: "Türkiye",
    phone: "0212 555 12 34",
    email: "info@abclojistik.com",
    contact: "Ahmet Yılmaz"
  },
  {
    id: "acc-2",
    code: "120.01.002",
    name: "XYZ Tedarik A.Ş.",
    type: "supplier",
    taxNumber: "9876543210",
    address: "Organize Sanayi Bölgesi 3. Cadde No:12",
    city: "Ankara",
    country: "Türkiye",
    phone: "0312 444 56 78",
    email: "tedarik@xyz.com",
    contact: "Mehmet Öz"
  },
  {
    id: "acc-3",
    code: "120.01.003",
    name: "Beta Market Zinciri",
    type: "customer",
    taxNumber: "5554443322",
    address: "Ticaret Merkezi B Blok",
    city: "İzmir",
    country: "Türkiye",
    phone: "0232 333 44 55",
    email: "siparis@betamarket.com",
    contact: "Ayşe Demir"
  },
  {
    id: "acc-4",
    code: "120.01.004",
    name: "Global Üretim Ltd.",
    type: "supplier",
    taxNumber: "1112223334",
    address: "Endüstri Bölgesi 5. Sokak",
    city: "Bursa",
    country: "Türkiye",
    phone: "0224 222 33 44",
    email: "uretim@global.com",
    contact: "Can Yıldırım"
  }
]

// Mock data for warehouses (Depolar)
const mockWarehouses = [
  {
    id: "wh-1",
    code: "DEPO-01",
    name: "Ana Depo - İstanbul",
    type: "main",
    isCustomerWarehouse: false,
    address: "Lojistik Merkez A-1",
    city: "İstanbul",
    capacity: 10000,
    currentStock: 6500,
    manager: "Ali Veli",
    phone: "0212 666 77 88"
  },
  {
    id: "wh-2",
    code: "DEPO-02",
    name: "Bölge Deposu - Ankara",
    type: "regional",
    isCustomerWarehouse: false,
    address: "Sanayi Sitesi D-4",
    city: "Ankara",
    capacity: 5000,
    currentStock: 3200,
    manager: "Fatma Kaya",
    phone: "0312 555 44 33"
  },
  {
    id: "wh-3",
    code: "DEPO-03",
    name: "Müşteri Deposu - Beta Market",
    type: "customer",
    isCustomerWarehouse: true,
    customerId: "acc-3",
    address: "Beta Market Lojistik Merkezi",
    city: "İzmir",
    capacity: 3000,
    currentStock: 1800,
    manager: "Zeynep Arslan",
    phone: "0232 777 88 99"
  },
  {
    id: "wh-4",
    code: "DEPO-04",
    name: "Transit Depo - Bursa",
    type: "transit",
    isCustomerWarehouse: false,
    address: "Otoyol Çıkışı No:25",
    city: "Bursa",
    capacity: 2000,
    currentStock: 500,
    manager: "Hasan Çelik",
    phone: "0224 888 99 00"
  }
]

// Mock data for transporters (Nakliyeciler)
const mockTransporters = [
  {
    id: "trans-1",
    truckPlate: "34 ABC 123",
    trailerPlate: "34 TR 456",
    driverName: "Mustafa Yılmaz",
    driverTC: "12345678901",
    driverPhone: "0555 111 22 33",
    vehicleType: "Tenteli TIR",
    logisticsCompany: "Hızlı Nakliyat A.Ş.",
    taxNumber: "9998887776",
    createdAt: "2024-01-15T10:00:00Z",
    lastUsed: "2024-12-25T14:30:00Z",
    totalShipments: 45
  },
  {
    id: "trans-2",
    truckPlate: "06 XYZ 789",
    trailerPlate: "06 DR 012",
    driverName: "Ahmet Demir",
    driverTC: "98765432109",
    driverPhone: "0544 222 33 44",
    vehicleType: "Sal Dorse",
    logisticsCompany: "Güven Lojistik Ltd.",
    taxNumber: "5556667778",
    createdAt: "2024-02-20T11:00:00Z",
    lastUsed: "2024-12-24T09:15:00Z",
    totalShipments: 32
  },
  {
    id: "trans-3",
    truckPlate: "35 DEF 456",
    trailerPlate: null,
    driverName: "Mehmet Kara",
    driverTC: "55544433322",
    driverPhone: "0533 333 44 55",
    vehicleType: "Kamyon",
    logisticsCompany: "Kendi Aracı",
    taxNumber: null,
    createdAt: "2024-03-10T08:00:00Z",
    lastUsed: "2024-12-23T16:45:00Z",
    totalShipments: 18
  },
  {
    id: "trans-4",
    truckPlate: "16 GHI 789",
    trailerPlate: "16 DS 345",
    driverName: "Ali Çetin",
    driverTC: "11122233344",
    driverPhone: "0542 444 55 66",
    vehicleType: "Damper",
    logisticsCompany: "Öz Nakliyat",
    taxNumber: "3334445556",
    createdAt: "2024-04-05T12:30:00Z",
    lastUsed: "2024-12-22T13:20:00Z",
    totalShipments: 27
  }
]

// Mock data
const mockShipments = [
  {
    id: "1",
    shipmentNumber: "INC-2024-001",
    type: "incoming",
    status: "in_transit",
    priority: "high",
    origin: {
      name: "ABC Tedarikçi A.Ş.",
      address: "Organize Sanayi Bölgesi 1. Cadde No:15",
      city: "Kocaeli",
      country: "Türkiye",
      contact: "Mehmet Yılmaz",
      phone: "0262 123 45 67",
      email: "mehmet@abctedarik.com"
    },
    destination: {
      name: "Ana Depo",
      address: "Lojistik Merkezi A Blok",
      city: "İstanbul",
      country: "Türkiye",
      contact: "Depo Müdürü",
      phone: "0212 987 65 43"
    },
    vehicle: {
      id: "v1",
      plate: "34 ABC 123",
      type: "Kamyon"
    },
    driver: {
      id: "d1",
      name: "Ahmet Kaya",
      phone: "0532 111 22 33"
    },
    cargo: {
      description: "Elektronik Malzemeler",
      weight: 2500,
      volume: 45,
      quantity: 150,
      value: 75000
    },
    expectedDeliveryDate: new Date(2024, 11, 28).toISOString(),
    createdAt: new Date(2024, 11, 25).toISOString(),
    updatedAt: new Date().toISOString(),
    notes: "Kırılacak malzeme, dikkatli taşınmalı"
  },
  {
    id: "2",
    shipmentNumber: "INC-2024-002",
    type: "incoming",
    status: "pending",
    priority: "medium",
    origin: {
      name: "XYZ Üretim Ltd.",
      address: "Sanayi Mahallesi 2. Sokak No:8",
      city: "Bursa",
      country: "Türkiye",
      contact: "Ali Demir",
      phone: "0224 555 66 77"
    },
    destination: {
      name: "Bölge Deposu",
      address: "Ticaret Bölgesi B-12",
      city: "Ankara",
      country: "Türkiye"
    },
    cargo: {
      description: "Tekstil Ürünleri",
      weight: 1200,
      volume: 30,
      quantity: 500
    },
    expectedDeliveryDate: new Date(2024, 11, 30).toISOString(),
    createdAt: new Date(2024, 11, 26).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "3",
    shipmentNumber: "INC-2024-003",
    type: "incoming",
    status: "delivered",
    priority: "low",
    origin: {
      name: "DEF Lojistik",
      address: "Liman Caddesi No:45",
      city: "Mersin",
      country: "Türkiye",
      contact: "Ayşe Kara",
      phone: "0324 111 22 33",
      email: "ayse@deflojistik.com"
    },
    destination: {
      name: "İzmir Depo",
      address: "Endüstri Bölgesi C-8",
      city: "İzmir",
      country: "Türkiye",
      contact: "Depo Sorumlusu",
      phone: "0232 999 88 77"
    },
    vehicle: {
      id: "v2",
      plate: "35 DEF 456",
      type: "TIR"
    },
    driver: {
      id: "d2",
      name: "Mustafa Öztürk",
      phone: "0544 333 44 55"
    },
    cargo: {
      description: "Gıda Ürünleri",
      weight: 8500,
      volume: 120,
      quantity: 2000,
      value: 120000
    },
    expectedDeliveryDate: new Date(2024, 11, 20).toISOString(),
    actualDeliveryDate: new Date(2024, 11, 20).toISOString(),
    createdAt: new Date(2024, 11, 18).toISOString(),
    updatedAt: new Date(2024, 11, 20).toISOString(),
    notes: "Soğuk zincir gerekli"
  }
]

const mockIncomingShipments = mockShipments.filter(s => s.type === 'incoming')

const mockOutgoingShipments = [
  {
    id: "4",
    shipmentNumber: "OUT-2024-001",
    type: "outgoing",
    status: "shipped",
    priority: "high",
    origin: {
      name: "Merkez Depo",
      address: "Lojistik Merkezi A Blok",
      city: "İstanbul",
      country: "Türkiye",
      contact: "Depo Müdürü",
      phone: "0212 987 65 43",
      email: "depo@sirket.com"
    },
    destination: {
      name: "XYZ Müşteri Ltd.",
      address: "Ticaret Bölgesi C-25",
      city: "İzmir",
      country: "Türkiye",
      contact: "Satınalma Müdürü",
      phone: "0232 444 55 66"
    },
    vehicle: {
      id: "v3",
      plate: "35 XYZ 456",
      type: "Kamyonet"
    },
    driver: {
      id: "d3",
      name: "Mehmet Öz",
      phone: "0533 222 33 44"
    },
    cargo: {
      description: "Yedek Parça Siparişi",
      weight: 850,
      volume: 12,
      quantity: 75,
      value: 45000
    },
    pickupDate: new Date(2024, 11, 26).toISOString(),
    deliveryDate: new Date(2024, 11, 29).toISOString(),
    createdAt: new Date(2024, 11, 24).toISOString(),
    updatedAt: new Date().toISOString(),
    notes: "Acil teslimat gerekli"
  },
  {
    id: "5",
    shipmentNumber: "OUT-2024-002",
    type: "outgoing",
    status: "preparing",
    priority: "medium",
    origin: {
      name: "Bölge Deposu",
      address: "Sanayi Sitesi D-4",
      city: "Ankara",
      country: "Türkiye"
    },
    destination: {
      name: "ABC Market Zinciri",
      address: "Perakende Plaza No:12",
      city: "Antalya",
      country: "Türkiye",
      contact: "Lojistik Koordinatörü",
      phone: "0242 333 44 55"
    },
    cargo: {
      description: "Gıda Ürünleri",
      weight: 2200,
      volume: 35,
      quantity: 200
    },
    pickupDate: new Date(2024, 11, 28).toISOString(),
    deliveryDate: new Date(2024, 11, 31).toISOString(),
    createdAt: new Date(2024, 11, 25).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "6",
    shipmentNumber: "OUT-2024-003",
    type: "outgoing",
    status: "ready",
    priority: "urgent",
    origin: {
      name: "Ana Fabrika",
      address: "Üretim Tesisleri 1. Cadde",
      city: "Bursa",
      country: "Türkiye"
    },
    destination: {
      name: "İhracat Limanı",
      address: "Liman İşletmeleri Gümrük Sahası",
      city: "Mersin",
      country: "Türkiye"
    },
    cargo: {
      description: "İhracat Konteyneri",
      weight: 15000,
      volume: 65,
      quantity: 1,
      value: 250000
    },
    pickupDate: new Date(2024, 11, 27).toISOString(),
    deliveryDate: new Date(2024, 11, 28).toISOString(),
    createdAt: new Date(2024, 11, 23).toISOString(),
    updatedAt: new Date().toISOString(),
    notes: "Gümrük evrakları hazır, acil sevkiyat"
  },
  {
    id: "7",
    shipmentNumber: "OUT-2024-004",
    type: "outgoing",
    status: "delivered",
    priority: "medium",
    origin: {
      name: "İstanbul Depo",
      address: "E-5 Yan Yol No:123",
      city: "İstanbul",
      country: "Türkiye"
    },
    destination: {
      name: "Bayii Network A.Ş.",
      address: "Serbest Bölge 4. Cadde",
      city: "Gaziantep",
      country: "Türkiye",
      contact: "Alım Müdürü",
      phone: "0342 222 33 44"
    },
    vehicle: {
      id: "v4",
      plate: "27 GAZ 789",
      type: "Kamyon"
    },
    driver: {
      id: "d4",
      name: "Ali Yıldırım",
      phone: "0555 666 77 88"
    },
    cargo: {
      description: "Makine Parçaları",
      weight: 5500,
      volume: 85,
      quantity: 320,
      value: 185000
    },
    pickupDate: new Date(2024, 11, 15).toISOString(),
    deliveryDate: new Date(2024, 11, 17).toISOString(),
    actualDeliveryDate: new Date(2024, 11, 17).toISOString(),
    createdAt: new Date(2024, 11, 14).toISOString(),
    updatedAt: new Date(2024, 11, 17).toISOString()
  }
]

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Check if requesting special data
    const dataType = searchParams.get('dataType')
    
    // Return accounts if requested
    if (dataType === 'accounts') {
      const type = searchParams.get('type')
      let accounts = [...mockAccounts]
      if (type && type !== 'all') {
        accounts = accounts.filter(a => a.type === type)
      }
      return NextResponse.json({ success: true, data: accounts })
    }
    
    // Return warehouses if requested
    if (dataType === 'warehouses') {
      const type = searchParams.get('type')
      let warehouses = [...mockWarehouses]
      if (type && type !== 'all') {
        warehouses = warehouses.filter(w => w.type === type)
      }
      return NextResponse.json({ success: true, data: warehouses })
    }
    
    // Return transporters if requested
    if (dataType === 'transporters') {
      const truckPlate = searchParams.get('truckPlate')
      if (truckPlate) {
        const transporter = mockTransporters.find(t => 
          t.truckPlate.toLowerCase().replace(/\s/g, '') === truckPlate.toLowerCase().replace(/\s/g, '')
        )
        return NextResponse.json({ 
          success: true, 
          data: transporter || null,
          found: !!transporter 
        })
      }
      return NextResponse.json({ success: true, data: mockTransporters })
    }
    const type = searchParams.get('type') || ''
    const status = searchParams.get('status') || ''
    const priority = searchParams.get('priority') || ''
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // Combine all shipments
    let allShipments = [...mockIncomingShipments, ...mockOutgoingShipments]
    
    // Filter by type
    if (type && type !== 'all') {
      allShipments = allShipments.filter(s => s.type === type)
    }
    
    // Filter by status
    if (status && status !== 'all') {
      allShipments = allShipments.filter(s => s.status === status)
    }
    
    // Filter by priority
    if (priority && priority !== 'all') {
      allShipments = allShipments.filter(s => s.priority === priority)
    }
    
    // Search filter
    if (search) {
      const searchLower = search.toLowerCase()
      allShipments = allShipments.filter(s => 
        s.shipmentNumber.toLowerCase().includes(searchLower) ||
        s.origin.name.toLowerCase().includes(searchLower) ||
        s.destination.name.toLowerCase().includes(searchLower) ||
        s.cargo.description.toLowerCase().includes(searchLower)
      )
    }
    
    // Calculate statistics based on filtered type
    let statistics: any = {}
    
    if (type === 'incoming') {
      const incoming = allShipments.filter(s => s.type === 'incoming')
      statistics = {
        total: incoming.length,
        pending: incoming.filter(s => s.status === 'pending').length,
        inTransit: incoming.filter(s => s.status === 'in_transit').length,
        delivered: incoming.filter(s => s.status === 'delivered').length,
        cancelled: incoming.filter(s => s.status === 'cancelled').length
      }
    } else if (type === 'outgoing') {
      const outgoing = allShipments.filter(s => s.type === 'outgoing')
      statistics = {
        total: outgoing.length,
        preparing: outgoing.filter(s => s.status === 'preparing').length,
        ready: outgoing.filter(s => s.status === 'ready').length,
        shipped: outgoing.filter(s => s.status === 'shipped').length,
        delivered: outgoing.filter(s => s.status === 'delivered').length,
        cancelled: outgoing.filter(s => s.status === 'cancelled').length
      }
    } else {
      statistics = {
        total: allShipments.length,
        incoming: allShipments.filter(s => s.type === 'incoming').length,
        outgoing: allShipments.filter(s => s.type === 'outgoing').length,
        inTransit: allShipments.filter(s => ['in_transit', 'shipped'].includes(s.status)).length,
        delivered: allShipments.filter(s => s.status === 'delivered').length,
        cancelled: allShipments.filter(s => s.status === 'cancelled').length
      }
    }
    
    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedShipments = allShipments.slice(startIndex, endIndex)
    
    return NextResponse.json({
      success: true,
      data: paginatedShipments,
      pagination: {
        page,
        limit,
        total: allShipments.length,
        totalPages: Math.ceil(allShipments.length / limit)
      },
      statistics
    })
  } catch (error: any) {
    console.error('Error in mock shipments API:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch shipments' },
      { status: 500 }
    )
  }
}

// POST: Create new shipment
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    
    // Generate shipment number
    const prefix = data.type === 'incoming' ? 'INC' : 'OUT'
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const shipmentNumber = `${prefix}-${year}-${random}`
    
    const newShipment = {
      id: Date.now().toString(),
      shipmentNumber,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    return NextResponse.json({ 
      success: true, 
      data: newShipment,
      message: 'Shipment created successfully (mock)' 
    })
  } catch (error: any) {
    console.error('Error creating shipment:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create shipment' },
      { status: 500 }
    )
  }
}

// PUT: Update shipment
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    
    return NextResponse.json({ 
      success: true, 
      data: { ...data, updatedAt: new Date().toISOString() },
      message: 'Shipment updated successfully (mock)' 
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update shipment' },
      { status: 500 }
    )
  }
}

// DELETE: Delete shipment
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Shipment ID is required' },
        { status: 400 }
      )
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Shipment deleted successfully (mock)' 
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete shipment' },
      { status: 500 }
    )
  }
}
