import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/laboratory - Tüm laboratuvar sonuçlarını getir
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const searchParams = req.nextUrl.searchParams;
    const status = searchParams.get('status');
    const productId = searchParams.get('productId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`lr.status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    if (productId) {
      conditions.push(`lr."productId" = $${paramIndex}`);
      values.push(productId);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT 
        lr.*,
        json_build_object('code', p.code, 'name', p.name) as product,
        json_build_object('code', prod.code) as production
      FROM lab_results lr
      LEFT JOIN products p ON lr."productId" = p.id
      LEFT JOIN productions prod ON lr."productionId" = prod.id
      ${whereClause}
      ORDER BY lr."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(limit, offset);

    const result = await client.query(query, values);
    const labResults = result.rows;

    const countQuery = `SELECT COUNT(*) as count FROM lab_results lr ${whereClause}`;
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3));
    const total = parseInt(countResult.rows[0].count);

    await client.end();

    return NextResponse.json({
      success: true,
      data: labResults,
      pagination: {
        total,
        limit,
        offset,
        hasMore: total > offset + limit
      }
    });
  } catch (error) {
    console.error('Laboratory API Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonuçları alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/laboratory - Yeni laboratuvar sonucu oluştur
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  
  try {
    const body = await req.json();
    const { 
      code, 
      productId, 
      productionId,
      testDate,
      result,
      status = 'PENDING',
      testedBy,
      notes 
    } = body;

    // Kod kontrolü
    if (code) {
      const existingResult = await client.query(
        'SELECT id FROM lab_results WHERE code = $1',
        [code]
      );
      if (existingResult.rows.length > 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: 'Bu kod zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const labResultQuery = await client.query(
      `INSERT INTO lab_results (
        code, "productId", "productionId", "testDate", result, status, "testedBy", notes,
        "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *`,
      [
        code || `LAB-${Date.now()}`,
        productId,
        productionId || null,
        new Date(testDate),
        result,
        status,
        testedBy || null,
        notes || null
      ]
    );

    const labResult = labResultQuery.rows[0];

    // Get related data
    const fullDataQuery = await client.query(
      `SELECT 
        lr.*,
        json_build_object('code', p.code, 'name', p.name) as product,
        json_build_object('code', prod.code) as production
      FROM lab_results lr
      LEFT JOIN products p ON lr."productId" = p.id
      LEFT JOIN productions prod ON lr."productionId" = prod.id
      WHERE lr.id = $1`,
      [labResult.id]
    );

    await client.end();

    return NextResponse.json({
      success: true,
      data: fullDataQuery.rows[0],
      message: 'Laboratuvar sonucu başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Laboratory Create Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}
