import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/inventory/products - Ürünleri getir
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "all";
    const isActive = searchParams.get("isActive") || "all";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase();

    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (search) {
      conditions.push(`(
        name ILIKE $${paramIndex} OR 
        code ILIKE $${paramIndex} OR 
        description ILIKE $${paramIndex}
      )`);
      values.push(`%${search}%`);
      paramIndex++;
    }
    
    if (category !== "all") {
      conditions.push(`category = $${paramIndex}`);
      values.push(category);
      paramIndex++;
    }
    
    if (isActive !== "all") {
      conditions.push(`"isActive" = $${paramIndex}`);
      values.push(isActive === "true");
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get products
    const query = `
      SELECT 
        p.*,
        (SELECT COUNT(*) FROM stocks WHERE "productId" = p.id) as "stockCount",
        (SELECT COUNT(*) FROM productions WHERE "productId" = p.id) as "productionCount",
        (SELECT COUNT(*) FROM shipment_items WHERE "productId" = p.id) as "shipmentCount"
      FROM products p
      ${whereClause}
      ORDER BY "${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(pageSize, (page - 1) * pageSize);

    const result = await client.query(query, values);
    const products = result.rows.map(p => ({
      ...p,
      _count: {
        stocks: parseInt(p.stockCount) || 0,
        productions: parseInt(p.productionCount) || 0,
        shipmentItems: parseInt(p.shipmentCount) || 0,
        labResults: 0
      }
    }));

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM products ${whereClause}`;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3));
    const totalCount = parseInt(countResult.rows[0].count);

    await client.end();

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Products API Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Ürün listesi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/inventory/products - Yeni ürün oluştur
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await req.json();
    const { 
      code,
      name,
      category,
      unit,
      price,
      cost,
      description,
      isActive = true
    } = body;

    // Kod benzersizliği kontrolü
    if (code) {
      const existingResult = await client.query(
        'SELECT id FROM products WHERE code = $1',
        [code]
      );
      if (existingResult.rows.length > 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: 'Bu ürün kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const productResult = await client.query(
      `INSERT INTO products (
        code, name, category, unit, price, cost, description, "isActive",
        "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *`,
      [
        code || `PRD-${Date.now()}`,
        name,
        category,
        unit,
        price ? parseFloat(price) : null,
        cost ? parseFloat(cost) : null,
        description,
        isActive
      ]
    );

    const product = productResult.rows[0];
    product._count = {
      stocks: 0,
      productions: 0,
      shipmentItems: 0,
      labResults: 0
    };

    await client.end();

    return NextResponse.json({
      success: true,
      data: product,
      message: 'Ürün başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Product Create Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Ürün oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}
