import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/production - Üretim kayıtlarını getir (YENİ SİSTEM)
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const status = searchParams.get("status");
    const materialId = searchParams.get("materialId");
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
    
    if (materialId) {
      conditions.push(`EXISTS (
        SELECT 1 FROM production_materials pm 
        WHERE pm."productionId" = p.id AND pm."materialId" = $${paramIndex}
      )`);
      values.push(materialId);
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
        p."outputProductName" ILIKE $${paramIndex}
      )`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get productions with materials
    const query = `
      SELECT 
        p.*,
        COALESCE(
          json_agg(
            json_build_object(
              'id', pm.id,
              'materialId', pm."materialId",
              'materialName', prod.name,
              'materialCode', prod.code,
              'quantity', pm.quantity,
              'unit', pm.unit,
              'labValues', pm."labValues",
              'lotNumber', pm."lotNumber",
              'supplierName', pm."supplierName"
            )
          ) FILTER (WHERE pm.id IS NOT NULL),
          '[]'::json
        ) as materials
      FROM productions p
      LEFT JOIN production_materials pm ON p.id = pm."productionId"
      LEFT JOIN products prod ON pm."materialId" = prod.id
      ${whereClause}
      GROUP BY p.id
      ORDER BY p."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(pageSize, (page - 1) * pageSize);

    const result = await client.query(query, values);
    const productions = result.rows;

    // Get total count
    const countQuery = `SELECT COUNT(DISTINCT p.id) as count FROM productions p LEFT JOIN production_materials pm ON p.id = pm."productionId" ${whereClause}`;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 2));
    const totalCount = parseInt(countResult.rows[0].count);

    // Get stats
    const statsQuery = `
      SELECT 
        COALESCE(SUM("plannedOutputQuantity"), 0) as "totalQuantity",
        COALESCE(AVG("plannedOutputQuantity"), 0) as "averageQuantity",
        COALESCE(SUM(cost), 0) as "totalCost",
        COALESCE(AVG(cost), 0) as "averageCost",
        COUNT(CASE WHEN status = 'PLANNED' THEN 1 END) as planned,
        COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END) as "inProgress",
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled
      FROM productions p
      ${whereClause}
    `;
    const statsResult = await client.query(statsQuery, values.slice(0, paramIndex - 2));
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

// POST /api/production - Yeni üretim kaydı oluştur (YENİ SİSTEM)
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await req.json();
    const { 
      code,
      automationRecipeId,
      outputProductName,
      plannedOutputQuantity,
      materials = [],
      plannedDate,
      operatorName,
      notes
    } = body;

    // Validation
    if (!outputProductName || !plannedOutputQuantity || materials.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Çıktı ürün adı, miktar ve en az bir girdi malzeme gereklidir' },
        { status: 400 }
      );
    }

    // Kod benzersizliği kontrolü
    const generatedCode = code || `PRD-${Date.now()}`;
    const existingResult = await client.query(
      'SELECT id FROM productions WHERE code = $1',
      [generatedCode]
    );
    if (existingResult.rows.length > 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Bu üretim kodu zaten kullanılıyor' },
        { status: 400 }
      );
    }

    // Malzeme kontrolü
    for (const material of materials) {
      const materialResult = await client.query(
        'SELECT id, name FROM products WHERE id = $1',
        [material.materialId]
      );
      if (materialResult.rows.length === 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: `Malzeme bulunamadı: ${material.materialId}` },
          { status: 404 }
        );
      }
    }

    // Transaction başlat
    await client.query('BEGIN');

    try {
      // Üretim kaydını oluştur
      const productionResult = await client.query(
        `INSERT INTO productions (
          code, "automationRecipeId", "outputProductName", "plannedOutputQuantity",
          "plannedDate", "operatorName", notes, status, "createdAt", "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'PLANNED', NOW(), NOW())
        RETURNING *`,
        [
          generatedCode,
          automationRecipeId || null,
          outputProductName,
          parseFloat(plannedOutputQuantity),
          new Date(plannedDate),
          operatorName || null,
          notes || null
        ]
      );

      const production = productionResult.rows[0];

      // Malzemeleri ekle
      for (const material of materials) {
        await client.query(
          `INSERT INTO production_materials (
            "productionId", "materialId", quantity, unit, "labValues", "lotNumber", "supplierName"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            production.id,
            material.materialId,
            parseFloat(material.quantity),
            material.unit,
            material.labValues ? JSON.stringify(material.labValues) : null,
            material.lotNumber || null,
            material.supplierName || null
          ]
        );
      }

      await client.query('COMMIT');

      // Get full data with materials
      const fullDataResult = await client.query(
        `SELECT 
          p.*,
          COALESCE(
            json_agg(
              json_build_object(
                'id', pm.id,
                'materialId', pm."materialId",
                'materialName', prod.name,
                'materialCode', prod.code,
                'quantity', pm.quantity,
                'unit', pm.unit,
                'labValues', pm."labValues",
                'lotNumber', pm."lotNumber",
                'supplierName', pm."supplierName"
              )
            ) FILTER (WHERE pm.id IS NOT NULL),
            '[]'::json
          ) as materials
        FROM productions p
        LEFT JOIN production_materials pm ON p.id = pm."productionId"
        LEFT JOIN products prod ON pm."materialId" = prod.id
        WHERE p.id = $1
        GROUP BY p.id`,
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
