import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

export async function GET(req: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "50")
    const limit = parseInt(searchParams.get("limit") || pageSize.toString())
    const search = searchParams.get("search") || ""
    const category = searchParams.get("category")
    const isActive = searchParams.get("isActive")

    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        p.code ILIKE $${paramIndex} OR 
        p.name ILIKE $${paramIndex} OR 
        p.description ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (category) {
      conditions.push(`p.category = $${paramIndex}`)
      values.push(category)
      paramIndex++
    }

    if (isActive !== null && isActive !== undefined) {
      conditions.push(`p."isActive" = $${paramIndex}`)
      values.push(isActive === 'true')
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM products p ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)
    const totalPages = Math.ceil(totalCount / pageSize)

    // Fetch products with stock information
    const productsQuery = `
      SELECT 
        p.*,
        COALESCE(SUM(s.quantity), 0) as "currentStock",
        w.name as "warehouseName",
        s.location as "warehouseLocation"
      FROM products p
      LEFT JOIN stocks s ON s."productId" = p.id
      LEFT JOIN warehouses w ON s."warehouseId" = w.id
      ${whereClause}
      GROUP BY p.id, w.name, s.location
      ORDER BY p."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * pageSize)
    
    const productsResult = await client.query(productsQuery, values)
    const products = productsResult.rows.map(product => ({
      id: product.id,
      code: product.code,
      name: product.name,
      category: product.category,
      unit: product.unit,
      unitPrice: parseFloat(product.price || 0),
      cost: parseFloat(product.cost || 0),
      description: product.description,
      isActive: product.isActive,
      currentStock: parseFloat(product.currentStock || 0),
      warehouseLocation: product.warehouseName 
        ? `${product.warehouseName}${product.warehouseLocation ? ' - ' + product.warehouseLocation : ''}`
        : product.warehouseLocation || undefined,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    }))

    await client.end()

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching products:", error)
    await client.end()
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch products",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await req.json()
    console.log("Creating product with data:", body)
    
    // Generate sequential code if not provided
    let code = body.code
    if (!code) {
      const maxCodeResult = await client.query(`
        SELECT code FROM products 
        WHERE code ~ '^PRD-[0-9]+$'
        ORDER BY code DESC 
        LIMIT 1
      `)
      
      let nextNumber = 1
      if (maxCodeResult.rows.length > 0) {
        const maxCode = maxCodeResult.rows[0].code
        const match = maxCode.match(/PRD-(\d+)/)
        if (match) {
          nextNumber = parseInt(match[1]) + 1
        }
      }
      
      code = `PRD-${nextNumber.toString().padStart(5, '0')}`
      console.log('Generated sequential code:', code)
    }
    
    // Check if code already exists
    const existingResult = await client.query(
      'SELECT id FROM products WHERE code = $1',
      [code]
    )
    
    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json({
        success: false,
        error: "Product code already exists"
      }, { status: 400 })
    }

    // Create product
    const insertQuery = `
      INSERT INTO products (
        code, name, category, unit, price, cost, description, "isActive",
        "createdAt", "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()
      ) RETURNING *
    `
    
    const productResult = await client.query(insertQuery, [
      code,
      body.name,
      body.category || null,
      body.unit || 'ADET',
      body.price || 0,
      body.cost || 0,
      body.description || null,
      body.isActive ?? true
    ])

    const product = productResult.rows[0]

    await client.end()

    console.log("Product created:", product.id)

    return NextResponse.json({
      success: true,
      data: product
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating product:", error)
    await client.end()
    
    return NextResponse.json({
      success: false,
      error: "Failed to create product",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 })
  }
}
