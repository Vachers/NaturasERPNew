import { NextRequest, NextResponse } from 'next/server'

// Mock data
const mockIncomingShipments = [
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
