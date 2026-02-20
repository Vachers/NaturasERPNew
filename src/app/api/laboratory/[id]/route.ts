import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/laboratory/[id] - Tek laboratuvar sonucunu getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;

    const query = `
      SELECT 
        lr.*,
        json_build_object('code', p.code, 'name', p.name, 'category', p.category) as product,
        json_build_object('code', prod.code, 'quantity', prod.quantity, 'status', prod.status) as production
      FROM lab_results lr
      LEFT JOIN products p ON lr."productId" = p.id
      LEFT JOIN productions prod ON lr."productionId" = prod.id
      WHERE lr.id = $1
    `;

    const result = await client.query(query, [id]);

    if (result.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Laboratuvar sonucu bulunamadı' },
        { status: 404 }
      );
    }

    await client.end();

    return NextResponse.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Laboratory Get By ID Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/laboratory/[id] - Laboratuvar sonucunu güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;
    const body = await req.json();
    const { 
      code, 
      productId, 
      productionId,
      testDate,
      result,
      status,
      testedBy,
      notes 
    } = body;

    // Mevcut kaydı kontrol et
    const existingResult = await client.query(
      'SELECT * FROM lab_results WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Laboratuvar sonucu bulunamadı' },
        { status: 404 }
      );
    }

    const existing = existingResult.rows[0];

    // Kod değiştirilmişse, benzersizliği kontrol et
    if (code && code !== existing.code) {
      const codeCheck = await client.query(
        'SELECT id FROM lab_results WHERE code = $1',
        [code]
      );
      if (codeCheck.rows.length > 0) {
        await client.end();
        return NextResponse.json(
          { success: false, error: 'Bu kod zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const updateResult = await client.query(
      `UPDATE lab_results SET
        code = $1,
        "productId" = $2,
        "productionId" = $3,
        "testDate" = $4,
        result = $5,
        status = $6,
        "testedBy" = $7,
        notes = $8,
        "updatedAt" = NOW()
      WHERE id = $9
      RETURNING *`,
      [
        code || existing.code,
        productId || existing.productId,
        productionId || existing.productionId,
        testDate ? new Date(testDate) : existing.testDate,
        result || existing.result,
        status || existing.status,
        testedBy || existing.testedBy,
        notes !== undefined ? notes : existing.notes,
        id
      ]
    );

    // Get full data with relations
    const fullDataQuery = `
      SELECT 
        lr.*,
        json_build_object('code', p.code, 'name', p.name) as product,
        json_build_object('code', prod.code) as production
      FROM lab_results lr
      LEFT JOIN products p ON lr."productId" = p.id
      LEFT JOIN productions prod ON lr."productionId" = prod.id
      WHERE lr.id = $1
    `;
    const fullDataResult = await client.query(fullDataQuery, [id]);

    await client.end();

    return NextResponse.json({
      success: true,
      data: fullDataResult.rows[0],
      message: 'Laboratuvar sonucu başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Laboratory Update Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/laboratory/[id] - Laboratuvar sonucunu sil
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;

    // Mevcut kaydı kontrol et
    const existingResult = await client.query(
      'SELECT id FROM lab_results WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Laboratuvar sonucu bulunamadı' },
        { status: 404 }
      );
    }

    await client.query('DELETE FROM lab_results WHERE id = $1', [id]);
    await client.end();

    return NextResponse.json({
      success: true,
      message: 'Laboratuvar sonucu başarıyla silindi'
    });
  } catch (error) {
    console.error('Laboratory Delete Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu silinirken hata oluştu' },
      { status: 500 }
    );
  }
}
