import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

// Validation schemas
const createDriverSchema = z.object({
  companyId: z.string().min(1, "Company ID is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  licenseNumber: z.string().min(1, "License number is required"),
  isActive: z.boolean().default(true),
  rating: z.number().min(0).max(5).optional().nullable()
})

const updateDriverSchema = createDriverSchema.partial().extend({
  id: z.string().min(1, "Driver ID is required")
})

// GET: Fetch drivers with filters
export async function GET(request: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const companyId = searchParams.get("companyId")
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase()

    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (search) {
      conditions.push(`(
        d."firstName" ILIKE $${paramIndex} OR 
        d."lastName" ILIKE $${paramIndex} OR 
        d.phone ILIKE $${paramIndex} OR 
        d."licenseNumber" ILIKE $${paramIndex}
      )`);
      values.push(`%${search}%`);
      paramIndex++;
    }
    
    if (companyId) {
      conditions.push(`d."companyId" = $${paramIndex}`);
      values.push(companyId);
      paramIndex++;
    }
    
    if (isActive !== null && isActive !== undefined && isActive !== "") {
      conditions.push(`d."isActive" = $${paramIndex}`);
      values.push(isActive === "true");
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Fetch drivers
    const query = `
      SELECT 
        d.*,
        json_build_object('id', lc.id, 'name', lc.name, 'code', lc.code) as company,
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" = d.id) as "shipmentCount"
      FROM logistic_drivers d
      LEFT JOIN logistic_companies lc ON d."companyId" = lc.id
      ${whereClause}
      ORDER BY d."${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(limit, (page - 1) * limit);

    const result = await client.query(query, values);
    const drivers = result.rows.map(d => ({
      ...d,
      _count: { shipments: parseInt(d.shipmentCount) || 0 }
    }));

    // Get active shipments for each driver
    if (drivers.length > 0) {
      const driverIds = drivers.map(d => d.id);
      const shipmentsQuery = `
        SELECT id, status, "logisticDriverId"
        FROM shipments
        WHERE "logisticDriverId" = ANY($1) AND status IN ('PLANNED', 'IN_TRANSIT')
      `;
      const shipmentsResult = await client.query(shipmentsQuery, [driverIds]);
      
      const shipmentsByDriver = shipmentsResult.rows.reduce((acc, s) => {
        if (!acc[s.logisticDriverId]) acc[s.logisticDriverId] = [];
        acc[s.logisticDriverId].push(s);
        return acc;
      }, {} as Record<string, any[]>);
      
      drivers.forEach(driver => {
        driver.shipments = shipmentsByDriver[driver.id] || [];
        delete driver.shipmentCount;
      });
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM logistic_drivers d ${whereClause}`;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3));
    const totalCount = parseInt(countResult.rows[0].count);

    // Get statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active,
        COUNT(CASE WHEN "isActive" = false THEN 1 END) as inactive
      FROM logistic_drivers d
      ${whereClause}
    `;
    const statsResult = await client.query(statsQuery, values.slice(0, paramIndex - 3));
    const stats = statsResult.rows[0];

    await client.end();

    return NextResponse.json({
      success: true,
      data: drivers,
      statistics: {
        total: parseInt(stats.total),
        active: parseInt(stats.active),
        inactive: parseInt(stats.inactive)
      },
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    })
  } catch (error: any) {
    console.error("Error fetching drivers:", error)
    await client.end();
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch drivers" },
      { status: 500 }
    )
  }
}

// POST: Create new driver
export async function POST(request: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await request.json()
    const validatedData = createDriverSchema.parse(body)

    // Check for duplicate license number
    const existingResult = await client.query(
      'SELECT id FROM logistic_drivers WHERE "licenseNumber" = $1',
      [validatedData.licenseNumber]
    );

    if (existingResult.rows.length > 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: "A driver with this license number already exists" },
        { status: 400 }
      )
    }

    // Check if company exists
    const companyResult = await client.query(
      'SELECT id FROM logistic_companies WHERE id = $1',
      [validatedData.companyId]
    );

    if (companyResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 400 }
      )
    }

    // Create the driver
    const driverResult = await client.query(
      `INSERT INTO logistic_drivers (
        "companyId", "firstName", "lastName", phone, email, "licenseNumber", "isActive", rating,
        "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *`,
      [
        validatedData.companyId,
        validatedData.firstName,
        validatedData.lastName,
        validatedData.phone || null,
        validatedData.email || null,
        validatedData.licenseNumber,
        validatedData.isActive,
        validatedData.rating || null
      ]
    );

    const driver = driverResult.rows[0];

    // Get company data
    const companyDataResult = await client.query(
      'SELECT id, name, code FROM logistic_companies WHERE id = $1',
      [driver.companyId]
    );
    driver.company = companyDataResult.rows[0];

    await client.end();

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Driver created successfully"
    })
  } catch (error: any) {
    console.error("Error creating driver:", error)
    await client.end();
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create driver" },
      { status: 500 }
    )
  }
}

// PUT: Update driver
export async function PUT(request: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await request.json()
    const validatedData = updateDriverSchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if driver exists
    const existingResult = await client.query(
      'SELECT * FROM logistic_drivers WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: "Driver not found" },
        { status: 404 }
      )
    }

    const existing = existingResult.rows[0];

    // Check for duplicate license number if it's being changed
    if (updateData.licenseNumber && updateData.licenseNumber !== existing.licenseNumber) {
      const duplicateResult = await client.query(
        'SELECT id FROM logistic_drivers WHERE "licenseNumber" = $1 AND id != $2',
        [updateData.licenseNumber, id]
      );

      if (duplicateResult.rows.length > 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: "Another driver with this license number already exists" },
          { status: 400 }
        )
      }
    }

    // If companyId is being changed, check if company exists
    if (updateData.companyId && updateData.companyId !== existing.companyId) {
      const companyResult = await client.query(
        'SELECT id FROM logistic_companies WHERE id = $1',
        [updateData.companyId]
      );

      if (companyResult.rows.length === 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: "Company not found" },
          { status: 400 }
        )
      }
    }

    // Build update query
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramIndex = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`"${key}" = $${paramIndex}`);
        updateValues.push(value);
        paramIndex++;
      }
    });

    updateFields.push(`"updatedAt" = NOW()`);
    updateValues.push(id);

    const updateQuery = `
      UPDATE logistic_drivers
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const updateResult = await client.query(updateQuery, updateValues);
    const driver = updateResult.rows[0];

    // Get company data
    const companyDataResult = await client.query(
      'SELECT id, name, code FROM logistic_companies WHERE id = $1',
      [driver.companyId]
    );
    driver.company = companyDataResult.rows[0];

    await client.end();

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Driver updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating driver:", error)
    await client.end();
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update driver" },
      { status: 500 }
    )
  }
}

// DELETE: Delete driver
export async function DELETE(request: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      await client.end();
      return NextResponse.json(
        { success: false, error: "Driver ID is required" },
        { status: 400 }
      )
    }

    // Check if driver exists and has active shipments
    const driverResult = await client.query(
      `SELECT 
        d.id,
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" = d.id AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments"
      FROM logistic_drivers d
      WHERE d.id = $1`,
      [id]
    );

    if (driverResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: "Driver not found" },
        { status: 404 }
      )
    }

    const activeShipments = parseInt(driverResult.rows[0].activeShipments);

    if (activeShipments > 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: "Cannot delete driver with active shipments" },
        { status: 400 }
      )
    }

    // Delete the driver
    await client.query('DELETE FROM logistic_drivers WHERE id = $1', [id]);
    await client.end();

    return NextResponse.json({
      success: true,
      message: "Driver deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting driver:", error)
    await client.end();
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete driver" },
      { status: 500 }
    )
  }
}
