import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET - Kaydedilmiş reçeteleri listele
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = parseInt(searchParams.get("offset") || "0")

    const recipesQuery = `
      SELECT 
        dr.*,
        (
          SELECT json_agg(
            json_build_object(
              'id', dri.id,
              'bunkerConfigId', dri."bunkerConfigId",
              'minPercentage', dri."minPercentage",
              'maxPercentage', dri."maxPercentage",
              'targetPercentage', dri."targetPercentage",
              'bunkerConfig', json_build_object(
                'id', abc.id,
                'bunkerNumber', abc."bunkerNumber",
                'name', abc.name,
                'capacity', abc.capacity,
                'unit', abc.unit,
                'productId', abc."productId"
              )
            )
          )
          FROM dosage_recipe_items dri
          LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
          WHERE dri."recipeId" = dr.id
        ) as items
      FROM dosage_recipes dr
      ORDER BY dr."createdAt" DESC
      LIMIT $1 OFFSET $2
    `
    
    const recipesResult = await client.query(recipesQuery, [limit, offset])
    const recipes = recipesResult.rows.map(row => ({
      ...row,
      items: row.items || []
    }))

    const countResult = await client.query('SELECT COUNT(*) as count FROM dosage_recipes')
    const total = parseInt(countResult.rows[0].count)

    await client.end()

    return NextResponse.json({
      recipes,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error("Error fetching saved recipes:", error)
    await client.end()
    return NextResponse.json(
      { error: "Reçeteler yüklenirken hata oluştu" },
      { status: 500 }
    )
  }
}

// POST - Yeni reçete kaydet
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const {
      name,
      description,
      bunkers,
      totalWeight,
      results,
    } = body

    // Reçete kodu oluştur
    const countResult = await client.query('SELECT COUNT(*) as count FROM dosage_recipes')
    const recipeCount = parseInt(countResult.rows[0].count)
    const code = `RCP-${String(recipeCount + 1).padStart(6, "0")}`

    // Reçete kaydet
    const insertQuery = `
      INSERT INTO dosage_recipes (
        id, code, name, description, "batchSize", "targetProtein", "targetFat", 
        "targetMoisture", "targetAsh", "targetProduct", status, "isActive", "createdAt", "updatedAt"
      ) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, 'DRAFT', $10, NOW(), NOW())
      RETURNING *
    `
    
    // Bunker verilerini JSON olarak targetProduct alanında sakla
    const bunkerData = JSON.stringify(bunkers || [])
    
    const recipeResult = await client.query(insertQuery, [
      code,
      name,
      description,
      totalWeight,
      results?.weightedAverages?.protein || null,
      results?.weightedAverages?.fat || null,
      results?.weightedAverages?.moisture || null,
      results?.weightedAverages?.ash || null,
      bunkerData,
      true
    ])

    const recipe = recipeResult.rows[0]
    await client.end()

    return NextResponse.json({
      success: true,
      recipe,
      message: "Reçete başarıyla kaydedildi",
    })
  } catch (error) {
    console.error("Error saving recipe:", error)
    await client.end()
    return NextResponse.json(
      { error: "Reçete kaydedilirken hata oluştu" },
      { status: 500 }
    )
  }
}
