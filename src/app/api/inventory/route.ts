import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/inventory - Stok bilgilerini getir
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = req.nextUrl.searchParams;
    const warehouseId = searchParams.get("warehouseId");
    const productId = searchParams.get("productId");
    const lowStock = searchParams.get("lowStock") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";

    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (warehouseId) {
      conditions.push(`s."warehouseId" = $${paramIndex}`);
      values.push(warehouseId);
      paramIndex++;
    }
    
    if (productId) {
      conditions.push(`s."productId" = $${paramIndex}`);
      values.push(productId);
      paramIndex++;
    }
    
    if (lowStock) {
      conditions.push(`(s.quantity <= COALESCE(s."minLevel", 10))`);
    }
    
    if (search) {
      conditions.push(`(p.name ILIKE $${paramIndex} OR p.code ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get stocks
    const query = `
      SELECT 
        s.*,
        json_build_object(
          'code', p.code,
          'name', p.name,
          'category', p.category,
          'unit', p.unit,
          'price', p.price
        ) as product,
        json_build_object(
          'code', w.code,
          'name', w.name
        ) as warehouse
      FROM stock s
      LEFT JOIN products p ON s."productId" = p.id
      LEFT JOIN warehouses w ON s."warehouseId" = w.id
      ${whereClause}
      ORDER BY s."updatedAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(pageSize, (page - 1) * pageSize);

    const result = await client.query(query, values);
    const stocks = result.rows;

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as count 
      FROM stock s
      LEFT JOIN products p ON s."productId" = p.id
      LEFT JOIN warehouses w ON s."warehouseId" = w.id
      ${whereClause}
    `;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3));
    const totalCount = parseInt(countResult.rows[0].count);

    // Get stats
    const statsQuery = `
      SELECT 
        COALESCE(SUM(s.quantity), 0) as "totalQuantity",
        COALESCE(AVG(s.quantity), 0) as "averageQuantity",
        COUNT(CASE WHEN s.quantity <= COALESCE(s."minLevel", 10) THEN 1 END) as "lowStockCount"
      FROM stock s
      LEFT JOIN products p ON s."productId" = p.id
      ${whereClause}
    `;
    const statsResult = await client.query(statsQuery, values.slice(0, paramIndex - 3));
    const stats = statsResult.rows[0];

    await client.end();

    return NextResponse.json({
      success: true,
      data: stocks,
      stats: {
        totalRecords: totalCount,
        totalQuantity: parseFloat(stats.totalQuantity),
        averageQuantity: parseFloat(stats.averageQuantity),
        lowStockCount: parseInt(stats.lowStockCount)
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Inventory API Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Stok bilgileri alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/inventory - Manuel stok ayarlaması
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await req.json();
    const { 
      productId,
      warehouseId,
      quantity,
      minLevel,
      maxLevel,
      location,
      adjustmentReason = 'Manuel stok ayarlama'
    } = body;

    // Ürün ve depo kontrolü
    const productResult = await client.query('SELECT id, unit FROM products WHERE id = $1', [productId]);
    const warehouseResult = await client.query('SELECT id FROM warehouses WHERE id = $1', [warehouseId]);

    if (productResult.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Ürün bulunamadı' }, { status: 404 });
    }

    if (warehouseResult.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Depo bulunamadı' }, { status: 404 });
    }

    const product = productResult.rows[0];

    // Mevcut stok kaydını kontrol et
    const existingStockResult = await client.query(
      'SELECT * FROM stock WHERE "productId" = $1 AND "warehouseId" = $2',
      [productId, warehouseId]
    );

    await client.query('BEGIN');

    try {
      let stockResult;

      if (existingStockResult.rows.length > 0) {
        // Mevcut stoku güncelle
        const existingStock = existingStockResult.rows[0];
        const quantityDifference = parseFloat(quantity) - existingStock.quantity;
        
        const updateResult = await client.query(
          `UPDATE stock SET
            quantity = $1,
            "minLevel" = $2,
            "maxLevel" = $3,
            location = $4,
            "updatedAt" = NOW()
          WHERE id = $5
          RETURNING *`,
          [
            parseFloat(quantity),
            minLevel ? parseFloat(minLevel) : existingStock.minLevel,
            maxLevel ? parseFloat(maxLevel) : existingStock.maxLevel,
            location || existingStock.location,
            existingStock.id
          ]
        );
        stockResult = updateResult.rows[0];

        // Stok hareketi oluştur
        if (quantityDifference !== 0) {
          const movementType = quantityDifference > 0 ? 'IN' : 'OUT';
          const movementQuantity = Math.abs(quantityDifference);

          await client.query(
            `INSERT INTO stock_movements (
              "stockId", type, quantity, description, reference, "createdAt", "updatedAt"
            ) VALUES ($1, $2, $3, $4, 'MANUAL_ADJUSTMENT', NOW(), NOW())`,
            [
              existingStock.id,
              movementType,
              movementQuantity,
              `${adjustmentReason} - Önceki: ${existingStock.quantity}, Yeni: ${quantity}`
            ]
          );
        }
      } else {
        // Yeni stok kaydı oluştur
        const insertResult = await client.query(
          `INSERT INTO stock (
            "productId", "warehouseId", quantity, "minLevel", "maxLevel",
            unit, location, "createdAt", "updatedAt"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
          RETURNING *`,
          [
            productId,
            warehouseId,
            parseFloat(quantity),
            minLevel ? parseFloat(minLevel) : null,
            maxLevel ? parseFloat(maxLevel) : null,
            product.unit,
            location
          ]
        );
        stockResult = insertResult.rows[0];

        // Stok hareketi oluştur
        await client.query(
          `INSERT INTO stock_movements (
            "stockId", type, quantity, description, reference, "createdAt", "updatedAt"
          ) VALUES ($1, 'IN', $2, $3, 'INITIAL_STOCK', NOW(), NOW())`,
          [stockResult.id, parseFloat(quantity), `İlk stok girişi - ${adjustmentReason}`]
        );
      }

      await client.query('COMMIT');

      // Get full data
      const fullDataResult = await client.query(
        `SELECT 
          s.*,
          json_build_object('code', p.code, 'name', p.name, 'unit', p.unit) as product,
          json_build_object('code', w.code, 'name', w.name) as warehouse
        FROM stock s
        LEFT JOIN products p ON s."productId" = p.id
        LEFT JOIN warehouses w ON s."warehouseId" = w.id
        WHERE s.id = $1`,
        [stockResult.id]
      );

      await client.end();

      return NextResponse.json({
        success: true,
        data: fullDataResult.rows[0],
        message: 'Stok başarıyla güncellendi'
      }, { status: existingStockResult.rows.length > 0 ? 200 : 201 });
    } catch (txError) {
      await client.query('ROLLBACK');
      throw txError;
    }
  } catch (error) {
    console.error('Inventory Update Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Stok güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}
