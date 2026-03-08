import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// POST /api/production/[id]/complete - Üretimi tamamla ve stok hareketlerini yap
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient();
  
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      actualOutputQuantity,
      outputLabValues,
      warehouseId, // Çıktı ürünün ekleneceği depo
      cost,
      notes
    } = body;

    // Validation
    if (!actualOutputQuantity || !warehouseId) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Gerçekleşen miktar ve depo bilgisi gereklidir' },
        { status: 400 }
      );
    }

    // Get production with materials
    const productionResult = await client.query(
      `SELECT 
        p.*,
        json_agg(
          json_build_object(
            'id', pm.id,
            'materialId', pm."materialId",
            'materialName', prod.name,
            'quantity', pm.quantity,
            'unit', pm.unit
          )
        ) as materials
      FROM productions p
      LEFT JOIN production_materials pm ON p.id = pm."productionId"
      LEFT JOIN products prod ON pm."materialId" = prod.id
      WHERE p.id = $1
      GROUP BY p.id`,
      [id]
    );

    if (productionResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Üretim kaydı bulunamadı' },
        { status: 404 }
      );
    }

    const production = productionResult.rows[0];

    if (production.status === 'COMPLETED') {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Bu üretim zaten tamamlanmış' },
        { status: 400 }
      );
    }

    // Check warehouse exists
    const warehouseResult = await client.query(
      'SELECT id, name FROM warehouses WHERE id = $1',
      [warehouseId]
    );

    if (warehouseResult.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Depo bulunamadı' },
        { status: 404 }
      );
    }

    // Transaction başlat
    await client.query('BEGIN');

    try {
      // 1. Create output product
      const outputProductCode = `OUT-${production.code}`;
      const outputProductResult = await client.query(
        `INSERT INTO products (
          code, name, category, unit, description, "isActive", "createdAt", "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
        RETURNING *`,
        [
          outputProductCode,
          production.outputProductName,
          'Üretim Çıktısı',
          'kg',
          `Üretim: ${production.code} - ${new Date().toLocaleDateString('tr-TR')}`
        ]
      );

      const outputProduct = outputProductResult.rows[0];

      // 2. Add lab results for output product
      if (outputLabValues) {
        await client.query(
          `INSERT INTO lab_results (
            code, "productId", "testDate", result, "createdAt", "updatedAt"
          ) VALUES ($1, $2, NOW(), $3, NOW(), NOW())`,
          [
            `LAB-${outputProductCode}`,
            outputProduct.id,
            JSON.stringify(outputLabValues)
          ]
        );
      }

      // 3. Deduct input materials from stock
      const materials = production.materials.filter((m: any) => m.id !== null);
      
      for (const material of materials) {
        // Check if stock exists
        const stockResult = await client.query(
          `SELECT * FROM stocks 
           WHERE "productId" = $1 AND "warehouseId" = $2`,
          [material.materialId, warehouseId]
        );

        if (stockResult.rows.length === 0) {
          throw new Error(`Stok bulunamadı: ${material.materialName}`);
        }

        const stock = stockResult.rows[0];

        if (stock.quantity < material.quantity) {
          throw new Error(`Yetersiz stok: ${material.materialName} (Mevcut: ${stock.quantity}, Gerekli: ${material.quantity})`);
        }

        // Update stock (deduct)
        await client.query(
          `UPDATE stocks 
           SET quantity = quantity - $1, "updatedAt" = NOW()
           WHERE id = $2`,
          [material.quantity, stock.id]
        );

        // Create stock movement (OUT)
        await client.query(
          `INSERT INTO stock_movements (
            "stockId", type, quantity, reference, description, date, "createdAt"
          ) VALUES ($1, 'OUT', $2, $3, $4, NOW(), NOW())`,
          [
            stock.id,
            material.quantity,
            production.code,
            `Üretim girdisi: ${production.outputProductName}`
          ]
        );
      }

      // 4. Add output product to stock
      const outputStockResult = await client.query(
        `SELECT * FROM stocks 
         WHERE "productId" = $1 AND "warehouseId" = $2`,
        [outputProduct.id, warehouseId]
      );

      let outputStockId;

      if (outputStockResult.rows.length === 0) {
        // Create new stock entry
        const newStockResult = await client.query(
          `INSERT INTO stocks (
            "productId", "warehouseId", quantity, unit, "createdAt", "updatedAt"
          ) VALUES ($1, $2, $3, 'kg', NOW(), NOW())
          RETURNING id`,
          [outputProduct.id, warehouseId, actualOutputQuantity]
        );
        outputStockId = newStockResult.rows[0].id;
      } else {
        // Update existing stock
        const existingStock = outputStockResult.rows[0];
        await client.query(
          `UPDATE stocks 
           SET quantity = quantity + $1, "updatedAt" = NOW()
           WHERE id = $2`,
          [actualOutputQuantity, existingStock.id]
        );
        outputStockId = existingStock.id;
      }

      // Create stock movement (IN)
      await client.query(
        `INSERT INTO stock_movements (
          "stockId", type, quantity, reference, description, date, "createdAt"
        ) VALUES ($1, 'IN', $2, $3, $4, NOW(), NOW())`,
        [
          outputStockId,
          actualOutputQuantity,
          production.code,
          `Üretim çıktısı: ${production.outputProductName}`
        ]
      );

      // 5. Calculate performance metrics
      const waste = production.plannedOutputQuantity - actualOutputQuantity;
      const wastePercentage = (waste / production.plannedOutputQuantity) * 100;
      const efficiency = (actualOutputQuantity / production.plannedOutputQuantity) * 100;

      // 6. Update production record
      await client.query(
        `UPDATE productions 
         SET 
           status = 'COMPLETED',
           "endDate" = NOW(),
           "outputProductId" = $1,
           "actualOutputQuantity" = $2,
           "outputLabValues" = $3,
           efficiency = $4,
           waste = $5,
           "wastePercentage" = $6,
           cost = $7,
           notes = $8,
           "updatedAt" = NOW()
         WHERE id = $9`,
        [
          outputProduct.id,
          actualOutputQuantity,
          outputLabValues ? JSON.stringify(outputLabValues) : null,
          efficiency,
          waste,
          wastePercentage,
          cost || null,
          notes || production.notes,
          id
        ]
      );

      await client.query('COMMIT');

      // Get updated production data
      const updatedResult = await client.query(
        `SELECT 
          p.*,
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
        data: updatedResult.rows[0],
        outputProduct: {
          id: outputProduct.id,
          code: outputProduct.code,
          name: outputProduct.name
        },
        message: 'Üretim başarıyla tamamlandı ve stok hareketleri yapıldı'
      });
    } catch (txError) {
      await client.query('ROLLBACK');
      throw txError;
    }
  } catch (error: any) {
    console.error('Production Complete Error:', error);
    await client.end();
    return NextResponse.json(
      { success: false, error: error.message || 'Üretim tamamlanırken hata oluştu' },
      { status: 500 }
    );
  }
}
