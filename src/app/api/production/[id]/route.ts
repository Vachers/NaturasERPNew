import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/production/[id] - Tek üretim kaydını getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;

    const result = await client.query(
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
      [id]
    );

    if (result.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Üretim kaydı bulunamadı' },
        { status: 404 }
      );
    }

    await client.end();

    return NextResponse.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Production Detail Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Üretim kaydı alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/production/[id] - Üretim kaydını güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      status,
      startDate,
      endDate,
      actualOutputQuantity,
      outputLabValues,
      efficiency,
      waste,
      cost,
      notes
    } = body;

    // Check if production exists
    const existingResult = await client.query(
      'SELECT * FROM productions WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Üretim kaydı bulunamadı' },
        { status: 404 }
      );
    }

    const existing = existingResult.rows[0];

    // Build update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (status !== undefined) {
      updates.push(`status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    if (startDate !== undefined) {
      updates.push(`"startDate" = $${paramIndex}`);
      values.push(startDate ? new Date(startDate) : null);
      paramIndex++;
    }

    if (endDate !== undefined) {
      updates.push(`"endDate" = $${paramIndex}`);
      values.push(endDate ? new Date(endDate) : null);
      paramIndex++;
    }

    if (actualOutputQuantity !== undefined) {
      updates.push(`"actualOutputQuantity" = $${paramIndex}`);
      values.push(parseFloat(actualOutputQuantity));
      paramIndex++;
      
      // Calculate waste if we have planned quantity
      if (existing.plannedOutputQuantity) {
        const wasteAmount = existing.plannedOutputQuantity - parseFloat(actualOutputQuantity);
        const wastePerc = (wasteAmount / existing.plannedOutputQuantity) * 100;
        
        updates.push(`waste = $${paramIndex}`);
        values.push(wasteAmount);
        paramIndex++;
        
        updates.push(`"wastePercentage" = $${paramIndex}`);
        values.push(wastePerc);
        paramIndex++;
      }
    }

    if (outputLabValues !== undefined) {
      updates.push(`"outputLabValues" = $${paramIndex}`);
      values.push(JSON.stringify(outputLabValues));
      paramIndex++;
    }

    if (efficiency !== undefined) {
      updates.push(`efficiency = $${paramIndex}`);
      values.push(parseFloat(efficiency));
      paramIndex++;
    }

    if (waste !== undefined) {
      updates.push(`waste = $${paramIndex}`);
      values.push(parseFloat(waste));
      paramIndex++;
    }

    if (cost !== undefined) {
      updates.push(`cost = $${paramIndex}`);
      values.push(cost ? parseFloat(cost) : null);
      paramIndex++;
    }

    if (notes !== undefined) {
      updates.push(`notes = $${paramIndex}`);
      values.push(notes);
      paramIndex++;
    }

    if (updates.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Güncellenecek alan bulunamadı' },
        { status: 400 }
      );
    }

    updates.push(`"updatedAt" = NOW()`);
    values.push(id);

    const updateQuery = `
      UPDATE productions 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    await client.query(updateQuery, values);

    // Get updated data with materials
    const result = await client.query(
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
      [id]
    );

    await client.end();

    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Üretim kaydı başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Production Update Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Üretim kaydı güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/production/[id] - Üretim kaydını sil
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;

    // Check if production exists
    const existingResult = await client.query(
      'SELECT * FROM productions WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Üretim kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // Delete production (materials will be deleted by CASCADE)
    await client.query('DELETE FROM productions WHERE id = $1', [id]);

    await client.end();

    return NextResponse.json({
      success: true,
      message: 'Üretim kaydı başarıyla silindi'
    });
  } catch (error) {
    console.error('Production Delete Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: 'Üretim kaydı silinirken hata oluştu' },
      { status: 500 }
    );
  }
}
