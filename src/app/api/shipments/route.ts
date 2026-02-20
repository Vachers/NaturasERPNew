import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

const createShipmentSchema = z.object({
  code: z.string().optional(),
  type: z.enum(["GIDEN", "GELEN"]).default("GIDEN"),
  cariId: z.string().min(1, "Customer is required"),
  vehicleId: z.string().optional().nullable(),
  departureDate: z.string(),
  arrivalDate: z.string().optional().nullable(),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  status: z.enum(["PLANNED", "IN_TRANSIT", "DELIVERED", "CANCELLED"]).default("PLANNED"),
  weight: z.number().optional().nullable(),
  volume: z.number().optional().nullable(),
  cost: z.number().optional().nullable(),
  notes: z.string().optional().nullable(),
  logisticCompanyId: z.string().optional().nullable(),
  logisticDriverId: z.string().optional().nullable(),
  logisticVehicleId: z.string().optional().nullable(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT", "CRITICAL"]).default("NORMAL"),
  urgencyLevel: z.enum(["STANDARD", "EXPRESS", "SAME_DAY", "IMMEDIATE"]).default("STANDARD"),
  specialInstructions: z.string().optional().nullable(),
  requiresApproval: z.boolean().default(false),
  estimatedCost: z.number().optional().nullable(),
  actualCost: z.number().optional().nullable(),
  supplierWaybillNo: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    unit: z.string(),
    unitPrice: z.number().optional(),
    weight: z.number().optional()
  })).optional()
})

const updateShipmentSchema = createShipmentSchema.partial().extend({
  id: z.string().min(1, "Shipment ID is required")
})

// GET: Fetch shipments with filters
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const type = searchParams.get("type")
    const cariId = searchParams.get("cariId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase()

    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      const p = '$' + paramIndex
      conditions.push('(s.code ILIKE ' + p + ' OR s.origin ILIKE ' + p + ' OR s.destination ILIKE ' + p + ' OR s.notes ILIKE ' + p + ' OR c.name ILIKE ' + p + ')')
      values.push('%' + search + '%')
      paramIndex++
    }
    if (status) {
      conditions.push('s.status = $' + paramIndex)
      values.push(status)
      paramIndex++
    }
    if (type) {
      conditions.push('s.type = $' + paramIndex)
      values.push(type)
      paramIndex++
    }
    if (cariId) {
      conditions.push('s."cariId" = $' + paramIndex)
      values.push(cariId)
      paramIndex++
    }
    if (startDate) {
      conditions.push('s."departureDate" >= $' + paramIndex)
      values.push(new Date(startDate))
      paramIndex++
    }
    if (endDate) {
      conditions.push('s."departureDate" <= $' + paramIndex)
      values.push(new Date(endDate))
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''
    const filterParamCount = values.length

    // Whitelist sortBy
    const allowedSort: Record<string, string> = {
      'createdAt': 's."createdAt"', 'departureDate': 's."departureDate"',
      'code': 's.code', 'status': 's.status', 'cost': 's.cost'
    }
    const sortColumn = allowedSort[sortBy] || 's."createdAt"'
    const sortDir = sortOrder === 'ASC' ? 'ASC' : 'DESC'

    const countResult = await client.query(
      'SELECT COUNT(*) as count FROM shipments s LEFT JOIN cariler c ON s."cariId" = c.id ' + whereClause,
      values.slice(0, filterParamCount)
    )
    const totalCount = parseInt(countResult.rows[0].count)

    const limitParam = '$' + paramIndex
    const offsetParam = '$' + (paramIndex + 1)
    values.push(limit, (page - 1) * limit)

    const shipmentsQuery = 'SELECT s.*, ' +
      'json_build_object(\'name\', c.name, \'code\', c.code, \'phone\', c.phone) as cariler, ' +
      'json_build_object(\'plate\', v.plate, \'brand\', v.brand, \'model\', v.model) as vehicle ' +
      'FROM shipments s ' +
      'LEFT JOIN cariler c ON s."cariId" = c.id ' +
      'LEFT JOIN vehicles v ON s."vehicleId" = v.id ' +
      whereClause + ' ' +
      'ORDER BY ' + sortColumn + ' ' + sortDir + ' ' +
      'LIMIT ' + limitParam + ' OFFSET ' + offsetParam

    const shipmentsResult = await client.query(shipmentsQuery, values)
    const shipments = shipmentsResult.rows

    // Get shipment items
    if (shipments.length > 0) {
      const shipmentIds = shipments.map((s: any) => s.id)
      const itemsResult = await client.query(
        'SELECT si.*, json_build_object(\'name\', p.name, \'code\', p.code, \'unit\', p.unit) as product ' +
        'FROM shipment_items si LEFT JOIN products p ON si."productId" = p.id WHERE si."shipmentId" = ANY($1)',
        [shipmentIds]
      )
      const itemsByShipment: Record<string, any[]> = {}
      itemsResult.rows.forEach((item: any) => {
        if (!itemsByShipment[item.shipmentId]) itemsByShipment[item.shipmentId] = []
        itemsByShipment[item.shipmentId].push(item)
      })
      shipments.forEach((shipment: any) => {
        shipment.items = itemsByShipment[shipment.id] || []
      })
    }

    // Statistics
    const statsResult = await client.query(
      'SELECT COUNT(*) as total, COALESCE(SUM(s.cost), 0) as "totalCost", ' +
      'COALESCE(SUM(s.weight), 0) as "totalWeight", ' +
      'COUNT(CASE WHEN s.status = \'PLANNED\' THEN 1 END) as planned, ' +
      'COUNT(CASE WHEN s.status = \'IN_TRANSIT\' THEN 1 END) as "inTransit", ' +
      'COUNT(CASE WHEN s.status = \'DELIVERED\' THEN 1 END) as delivered, ' +
      'COUNT(CASE WHEN s.status = \'CANCELLED\' THEN 1 END) as cancelled, ' +
      'COUNT(CASE WHEN s.type = \'GIDEN\' THEN 1 END) as outgoing, ' +
      'COUNT(CASE WHEN s.type = \'GELEN\' THEN 1 END) as incoming ' +
      'FROM shipments s LEFT JOIN cariler c ON s."cariId" = c.id ' + whereClause,
      values.slice(0, filterParamCount)
    )
    const stats = statsResult.rows[0]

    await client.end()
    return NextResponse.json({
      success: true,
      data: shipments,
      statistics: {
        total: parseInt(stats.total), totalCost: parseFloat(stats.totalCost),
        totalWeight: parseFloat(stats.totalWeight),
        planned: parseInt(stats.planned), inTransit: parseInt(stats.inTransit),
        delivered: parseInt(stats.delivered), cancelled: parseInt(stats.cancelled),
        outgoing: parseInt(stats.outgoing), incoming: parseInt(stats.incoming)
      },
      pagination: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) }
    })
  } catch (error: any) {
    console.error("Error fetching shipments:", error)
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Create new shipment
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const validatedData = createShipmentSchema.parse(body)

    // Generate shipment code
    if (!validatedData.code) {
      const d = new Date()
      const dateStr = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
      const countResult = await client.query('SELECT COUNT(*) as count FROM shipments WHERE DATE("createdAt") = CURRENT_DATE')
      const seq = String(parseInt(countResult.rows[0].count) + 1).padStart(4, '0')
      validatedData.code = 'SEV-' + dateStr + '-' + seq
    }

    // Check customer
    const customerResult = await client.query('SELECT id FROM cariler WHERE id = $1', [validatedData.cariId])
    if (customerResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Cari hesap bulunamadı" }, { status: 400 })
    }

    await client.query('BEGIN')
    try {
      const { items, ...sd } = validatedData
      const shipmentResult = await client.query(
        'INSERT INTO shipments (code, type, "cariId", "vehicleId", "departureDate", "arrivalDate", ' +
        'origin, destination, status, weight, volume, cost, notes, ' +
        '"logisticCompanyId", "logisticDriverId", "logisticVehicleId", ' +
        'priority, "urgencyLevel", "specialInstructions", "requiresApproval", ' +
        '"estimatedCost", "actualCost", "createdAt", "updatedAt") ' +
        'VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,NOW(),NOW()) RETURNING *',
        [sd.code, sd.type, sd.cariId, sd.vehicleId || null,
         new Date(sd.departureDate), sd.arrivalDate ? new Date(sd.arrivalDate) : null,
         sd.origin, sd.destination, sd.status, sd.weight || null, sd.volume || null,
         sd.cost || null, sd.notes || null, sd.logisticCompanyId || null,
         sd.logisticDriverId || null, sd.logisticVehicleId || null,
         sd.priority, sd.urgencyLevel, sd.specialInstructions || null,
         sd.requiresApproval, sd.estimatedCost || null, sd.actualCost || null]
      )
      const shipment = shipmentResult.rows[0]

      // Create shipment items
      if (items && items.length > 0) {
        for (const item of items) {
          await client.query(
            'INSERT INTO shipment_items ("shipmentId", "productId", quantity, unit, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,NOW(),NOW())',
            [shipment.id, item.productId, item.quantity, item.unit]
          )
        }
      }

      // Create waybill automatically
      if (sd.supplierWaybillNo || sd.status === 'DELIVERED') {
        const wbType = sd.type === 'GELEN' ? 'GIRIS' : 'CIKIS'
        const wbCode = (wbType === 'GIRIS' ? 'GRS' : 'CKS') + '-' + (sd.code || shipment.code)
        await client.query(
          'INSERT INTO waybills (code, type, "shipmentId", "cariId", "supplierWaybillNo", "issueDate", status, "createdAt", "updatedAt") ' +
          'VALUES ($1,$2,$3,$4,$5,NOW(),\'ISSUED\',NOW(),NOW())',
          [wbCode, wbType, shipment.id, sd.cariId, sd.supplierWaybillNo || null]
        )
      }

      // AUTO-TRIGGER: If DELIVERED, create cari movement + stock movements
      if (sd.status === 'DELIVERED' && items && items.length > 0) {
        await processShipmentIntegration(client, shipment, sd.type, items)
      }

      await client.query('COMMIT')
      await client.end()
      return NextResponse.json({ success: true, data: shipment, message: "Sevkiyat oluşturuldu" })
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error: any) {
    console.error("Error creating shipment:", error)
    await client.end()
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// Auto-trigger: cari movement + stock movements when shipment delivered
async function processShipmentIntegration(
  client: any, shipment: any, type: string,
  items: Array<{ productId: string; quantity: number; unit: string }>
) {
  const movementType = type === 'GELEN' ? 'BORC' : 'ALACAK'
  const desc = (type === 'GELEN' ? 'Gelen mal sevkiyatı - ' : 'Giden mal sevkiyatı - ') + shipment.code

  // 1. Create cari movement
  await client.query(
    'INSERT INTO cari_movements ("cariId", type, amount, date, description, reference, "documentType", "createdAt", "updatedAt") ' +
    'VALUES ($1,$2,$3,NOW(),$4,$5,\'IRSALIYE\',NOW(),NOW())',
    [shipment.cariId, movementType, shipment.cost || 0, desc, shipment.code]
  )

  // 2. Update cari balance
  if (shipment.cost) {
    const change = movementType === 'BORC' ? shipment.cost : -shipment.cost
    await client.query(
      'UPDATE cariler SET "currentBalance" = COALESCE("currentBalance",0) + $1, "updatedAt" = NOW() WHERE id = $2',
      [change, shipment.cariId]
    )
  }

  // 3. Stock movements
  const stockType = type === 'GELEN' ? 'IN' : 'OUT'
  for (const item of items) {
    const stockResult = await client.query('SELECT id, quantity FROM stocks WHERE "productId" = $1 LIMIT 1', [item.productId])
    let stockId: string

    if (stockResult.rows.length > 0) {
      stockId = stockResult.rows[0].id
      const newQty = stockType === 'IN'
        ? parseFloat(stockResult.rows[0].quantity) + item.quantity
        : Math.max(0, parseFloat(stockResult.rows[0].quantity) - item.quantity)
      await client.query('UPDATE stocks SET quantity = $1, "updatedAt" = NOW() WHERE id = $2', [newQty, stockId])
    } else {
      const whResult = await client.query('SELECT id FROM warehouses LIMIT 1')
      if (whResult.rows.length === 0) continue
      const newStock = await client.query(
        'INSERT INTO stocks ("productId", "warehouseId", quantity, unit, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,NOW(),NOW()) RETURNING id',
        [item.productId, whResult.rows[0].id, stockType === 'IN' ? item.quantity : 0, item.unit]
      )
      stockId = newStock.rows[0].id
    }

    await client.query(
      'INSERT INTO stock_movements ("stockId", type, quantity, description, reference, "shipmentId", "isAutomatic", "createdAt", "updatedAt") ' +
      'VALUES ($1,$2,$3,$4,$5,$6,true,NOW(),NOW())',
      [stockId, stockType, item.quantity, 'Sevkiyat: ' + shipment.code, shipment.code, shipment.id]
    )
  }

  // 4. Mark processed
  await client.query('UPDATE shipments SET "stockProcessed" = true, "stockProcessedAt" = NOW() WHERE id = $1', [shipment.id])
}

// PUT: Update shipment
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const validatedData = updateShipmentSchema.parse(body)
    const { id, items, ...updateData } = validatedData

    const existingResult = await client.query('SELECT * FROM shipments WHERE id = $1', [id])
    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Sevkiyat bulunamadı" }, { status: 404 })
    }

    await client.query('BEGIN')
    try {
      const updateFields: string[] = []
      const updateValues: any[] = []
      let pIdx = 1

      Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key === 'departureDate' || key === 'arrivalDate') {
            updateFields.push('"' + key + '" = $' + pIdx)
            updateValues.push(value ? new Date(value as string) : null)
          } else {
            updateFields.push('"' + key + '" = $' + pIdx)
            updateValues.push(value)
          }
          pIdx++
        }
      })

      updateFields.push('"updatedAt" = NOW()')
      updateValues.push(id)

      const updateQuery = 'UPDATE shipments SET ' + updateFields.join(', ') + ' WHERE id = $' + pIdx + ' RETURNING *'
      const updateResult = await client.query(updateQuery, updateValues)
      const updatedShipment = updateResult.rows[0]

      if (items !== undefined) {
        await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [id])
        if (items.length > 0) {
          for (const item of items) {
            await client.query(
              'INSERT INTO shipment_items ("shipmentId", "productId", quantity, unit, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,NOW(),NOW())',
              [id, item.productId, item.quantity, item.unit]
            )
          }
        }
      }

      // AUTO-TRIGGER on status change to DELIVERED
      const existing = existingResult.rows[0]
      if (updateData.status === 'DELIVERED' && existing.status !== 'DELIVERED' && !existing.stockProcessed) {
        const shipmentItems = await client.query(
          'SELECT "productId", quantity, unit FROM shipment_items WHERE "shipmentId" = $1', [id]
        )
        if (shipmentItems.rows.length > 0) {
          await processShipmentIntegration(client, updatedShipment, updatedShipment.type, shipmentItems.rows)
        }
      }

      await client.query('COMMIT')
      await client.end()
      return NextResponse.json({ success: true, data: updatedShipment, message: "Sevkiyat güncellendi" })
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error: any) {
    console.error("Error updating shipment:", error)
    await client.end()
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// DELETE: Delete shipment
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const id = request.nextUrl.searchParams.get("id")
    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: "ID zorunludur" }, { status: 400 })
    }

    const shipmentResult = await client.query('SELECT status FROM shipments WHERE id = $1', [id])
    if (shipmentResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Sevkiyat bulunamadı" }, { status: 404 })
    }

    if (shipmentResult.rows[0].status === "IN_TRANSIT" || shipmentResult.rows[0].status === "DELIVERED") {
      await client.end()
      return NextResponse.json({ success: false, error: "Yoldaki veya teslim edilmiş sevkiyat silinemez" }, { status: 400 })
    }

    await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [id])
    await client.query('DELETE FROM waybills WHERE "shipmentId" = $1', [id])
    await client.query('DELETE FROM shipments WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: "Sevkiyat silindi" })
  } catch (error: any) {
    console.error("Error deleting shipment:", error)
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
