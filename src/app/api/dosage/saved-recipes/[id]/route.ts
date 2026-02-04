import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET - Tek reçete detayı
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recipe = await prisma.dosageRecipe.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            bunkerConfig: true,
          },
        },
      },
    })

    if (!recipe) {
      return NextResponse.json(
        { error: "Reçete bulunamadı" },
        { status: 404 }
      )
    }

    return NextResponse.json(recipe)
  } catch (error) {
    console.error("Error fetching recipe:", error)
    return NextResponse.json(
      { error: "Reçete yüklenirken hata oluştu" },
      { status: 500 }
    )
  }
}

// DELETE - Reçete sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.dosageRecipe.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: "Reçete başarıyla silindi",
    })
  } catch (error) {
    console.error("Error deleting recipe:", error)
    return NextResponse.json(
      { error: "Reçete silinirken hata oluştu" },
      { status: 500 }
    )
  }
}
