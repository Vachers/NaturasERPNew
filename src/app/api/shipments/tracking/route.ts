import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/shipments/tracking - Get shipment tracking data
export async function GET(request: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");

    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (search) {
      conditions.push(`(s.code ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }
    
    if (status) {
      conditions.push(`s.status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get shipments with tracking information
    const query = `
      SELECT 
        s.*,
        json_build_object(
          'name', c.name,
          'code', c.code,
          'phone', c.phone
        ) as cariler,
        json_build_object(
          'plate', v.plate,
          'brand', v.brand,
          'model', v.model
        ) as vehicle
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      LEFT JOIN vehicles v ON s."vehicleId" = v.id
      ${whereClause}
      ORDER BY s."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(limit, (page - 1) * limit);

    const result = await client.query(query, values);
    const shipments = result.rows;

    // Get shipment items
    if (shipments.length > 0) {
      const shipmentIds = shipments.map(s => s.id);
      const itemsQuery = `
        SELECT 
          si.*,
          json_build_object('name', p.name, 'code', p.code, 'unit', p.unit) as product
        FROM shipment_items si
        LEFT JOIN products p ON si."productId" = p.id
        WHERE si."shipmentId" = ANY($1)
      `;
      const itemsResult = await client.query(itemsQuery, [shipmentIds]);
      
      const itemsByShipment = itemsResult.rows.reduce((acc, item) => {
        if (!acc[item.shipmentId]) acc[item.shipmentId] = [];
        acc[item.shipmentId].push(item);
        return acc;
      }, {} as Record<string, any[]>);
      
      shipments.forEach(shipment => {
        shipment.items = itemsByShipment[shipment.id] || [];
      });
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as count
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      ${whereClause}
    `;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3));
    const totalCount = parseInt(countResult.rows[0].count);

    // Add tracking status information
    const trackingData = shipments.map(shipment => ({
      ...shipment,
      tracking: {
        currentStatus: shipment.status,
        estimatedArrival: shipment.arrivalDate,
        actualArrival: shipment.status === 'DELIVERED' ? shipment.updatedAt : null,
        isOnTime: shipment.arrivalDate ? new Date() <= new Date(shipment.arrivalDate) : true,
        daysRemaining: shipment.arrivalDate 
          ? Math.ceil((new Date(shipment.arrivalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          : null
      }
    }));

    await client.end();

    return NextResponse.json({
      success: true,
      data: trackingData,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error: any) {
    console.error("Error fetching tracking data:", error);
    await client.end();
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch tracking data" },
      { status: 500 }
    );
  }
}
