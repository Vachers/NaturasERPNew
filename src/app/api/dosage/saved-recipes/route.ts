import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET - Kaydedilmiş reçeteleri listele
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = parseInt(searchParams.get("offset") || "0")

    const recipes = await prisma.dosageRecipe.findMany({
      take: limit,
      skip: offset,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        items: {
          include: {
            bunkerConfig: true,
          },
        },
      },
    })

    const total = await prisma.dosageRecipe.count()

    return NextResponse.json({
      recipes,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error("Error fetching saved recipes:", error)
    return NextResponse.json(
      { error: "Reçeteler yüklenirken hata oluştu" },
      { status: 500 }
    )
  }
}

// POST - Yeni reçete kaydet
export async function POST(request: NextRequest) {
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
    const recipeCount = await prisma.dosageRecipe.count()
    const code = `RCP-${String(recipeCount + 1).padStart(6, "0")}`

    // Reçete kaydet
    const recipe = await prisma.dosageRecipe.create({
      data: {
        code,
        name,
        description,
        batchSize: totalWeight,
        targetProtein: results?.weightedAverages?.protein,
        targetFat: results?.weightedAverages?.fat,
        targetMoisture: results?.weightedAverages?.moisture,
        targetAsh: results?.weightedAverages?.ash,
        status: "ACTIVE",
        isActive: true,
      },
    })

    return NextResponse.json({
      success: true,
      recipe,
      message: "Reçete başarıyla kaydedildi",
    })
  } catch (error) {
    console.error("Error saving recipe:", error)
    return NextResponse.json(
      { error: "Reçete kaydedilirken hata oluştu" },
      { status: 500 }
    )
  }
}
