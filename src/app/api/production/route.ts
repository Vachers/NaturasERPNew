import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/production - Üretim kayıtlarını getir
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const status = searchParams.get("status");
    const productId = searchParams.get("productId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search") || "";

    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (status) {
      conditions.push(`p.status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }
    
    if (productId) {
      conditions.push(`p."productId" = $${paramIndex}`);
      values.push(productId);
      paramIndex++;
    }
    
    if (startDate && endDate) {
      conditions.push(`p."plannedDate" BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
      values.push(new Date(startDate), new Date(endDate));
      paramIndex += 2;
    }
    
    if (search) {
      conditions.push(`(
        p.code ILIKE $${paramIndex} OR 
        p.notes ILIKE $${paramIndex} OR 
        prod.name ILIKE $${paramIndex}
      )`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get productions
    const query = `
      SELECT 
        p.*,
        json_build_object(
          'code', prod.code,
          'name', prod.name,
          'unit', prod.unit
        ) as product
      FROM productions p
      LEFT JOIN products prod ON p."productId" = prod.id
      ${whereClause}
      ORDER BY p."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(pageSize, (page - 1) * pageSize);

    const result = await client.query(query, values);
    const productions = result.rows;

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM productions p LEFT JOIN products prod ON p."productId" = prod.id ${whereClause}`;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3));
    const totalCount = parseInt(countResult.rows[0].count);

    // Get stats
    const statsQuery = `
      SELECT 
        COALESCE(SUM(quantity), 0) as "totalQuantity",
        COALESCE(AVG(quantity), 0) as "averageQuantity",
        COALESCE(SUM(cost), 0) as "totalCost",
        COALESCE(AVG(cost), 0) as "averageCost",
        COUNT(CASE WHEN status = 'PLANNED' THEN 1 END) as planned,
        COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END) as "inProgress",
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled
      FROM productions p
      LEFT JOIN products prod ON p."productId" = prod.id
      ${whereClause}
    `;
    const statsResult = await client.query(statsQuery, values.slice(0, paramIndex - 3));
    const stats = statsResult.rows[0];

    await client.end();

    return NextResponse.json({
      success: true,
      data: productions,
      stats: {
        totalRecords: totalCount,
        totalQuantity: parseFloat(stats.totalQuantity),
        averageQuantity: parseFloat(stats.averageQuantity),
        totalCost: parseFloat(stats.totalCost),
        averageCost: parseFloat(stats.averageCost),
        statusCounts: {
          PLANNED: parseInt(stats.planned),
          IN_PROGRESS: parseInt(stats.inProgress),
          COMPLETED: parseInt(stats.completed),
          CANCELLED: parseInt(stats.cancelled)
        }
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Production API Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Üretim kayıtları alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/production - Yeni üretim kaydı oluştur
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await req.json();
    const { 
      code,
      productId,
      quantity,
      plannedDate,
      startDate,
      endDate,
      cost,
      notes,
      materials = []
    } = body;

    // Kod benzersizliği kontrolü
    if (code) {
      const existingResult = await client.query(
        'SELECT id FROM productions WHERE code = $1',
        [code]
      );
      if (existingResult.rows.length > 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: 'Bu üretim kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    // Ürün kontrolü
    const productResult = await client.query(
      'SELECT id FROM products WHERE id = $1',
      [productId]
    );

    if (productResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Ürün bulunamadı' },
        { status: 404 }
      );
    }

    // Transaction başlat
    await client.query('BEGIN');

    try {
      // Üretim kaydını oluştur
      const productionResult = await client.query(
        `INSERT INTO productions (
          code, "productId", quantity, "plannedDate", "startDate", "endDate",
          cost, notes, status, "createdAt", "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PLANNED', NOW(), NOW())
        RETURNING *`,
        [
          code || `PROD-${Date.now()}`,
          productId,
          parseFloat(quantity),
          new Date(plannedDate),
          startDate ? new Date(startDate) : null,
          endDate ? new Date(endDate) : null,
          cost ? parseFloat(cost) : null,
          notes
        ]
      );

      const production = productionResult.rows[0];

      // Malzemeleri ekle
      if (materials.length > 0) {
        for (const material of materials) {
          await client.query(
            `INSERT INTO production_materials (
              "productionId", "materialId", quantity, unit, "createdAt", "updatedAt"
            ) VALUES ($1, $2, $3, $4, NOW(), NOW())`,
            [production.id, material.materialId, parseFloat(material.quantity), material.unit]
          );
        }
      }

      await client.query('COMMIT');

      // Get full data with product
      const fullDataResult = await client.query(
        `SELECT 
          p.*,
          json_build_object('code', prod.code, 'name', prod.name, 'unit', prod.unit) as product
        FROM productions p
        LEFT JOIN products prod ON p."productId" = prod.id
        WHERE p.id = $1`,
        [production.id]
      );

      await client.end();

      return NextResponse.json({
        success: true,
        data: fullDataResult.rows[0],
        message: 'Üretim kaydı başarıyla oluşturuldu'
      }, { status: 201 });
    } catch (txError) {
      await client.query('ROLLBACK');
      throw txError;
    }
  } catch (error) {
    console.error('Production Create Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Üretim kaydı oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}
