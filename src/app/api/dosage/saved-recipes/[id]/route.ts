import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET - Tek reçete detayı
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await context.params
    
    const recipeQuery = `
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
                'productId', abc."productId",
                'isActive', abc."isActive"
              )
            )
          )
          FROM dosage_recipe_items dri
          LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
          WHERE dri."recipeId" = dr.id
        ) as items
      FROM dosage_recipes dr
      WHERE dr.id = $1
    `
    
    const result = await client.query(recipeQuery, [id])
    await client.end()

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Reçete bulunamadı" },
        { status: 404 }
      )
    }

    const recipe = result.rows[0]
    recipe.items = recipe.items || []

    return NextResponse.json(recipe)
  } catch (error) {
    console.error("Error fetching recipe:", error)
    await client.end()
    return NextResponse.json(
      { error: "Reçete yüklenirken hata oluştu" },
      { status: 500 }
    )
  }
}

// DELETE - Reçete sil
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await context.params
    
    await client.query('DELETE FROM dosage_recipes WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({
      success: true,
      message: "Reçete başarıyla silindi",
    })
  } catch (error) {
    console.error("Error deleting recipe:", error)
    await client.end()
    return NextResponse.json(
      { error: "Reçete silinirken hata oluştu" },
      { status: 500 }
    )
  }
}
