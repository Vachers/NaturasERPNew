import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Document update schema
const documentUpdateSchema = z.object({
  title: z.string().min(1, "Başlık gereklidir").optional(),
  description: z.string().optional(),
  type: z.enum(["CONTRACT", "INVOICE", "REPORT", "CERTIFICATE", "OTHER"]).optional(),
  category: z.string().min(1, "Kategori gereklidir").optional(),
  filePath: z.string().optional(),
  fileSize: z.number().optional(),
  fileType: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED", "ARCHIVED"]).optional(),
  departmentId: z.string().optional(),
  expiryDate: z.string().datetime().optional().nullable(),
  isPublic: z.boolean().optional(),
  version: z.number().optional()
})

// Document review schema
const documentReviewSchema = z.object({
  reviewerId: z.string().min(1, "Reviewer ID gereklidir"),
  status: z.enum(["APPROVED", "REJECTED", "NEEDS_REVISION"]),
  comment: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM")
})

// GET /api/documents/[id] - Get single document by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Döküman ID gereklidir" },
        { status: 400 }
      )
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        cariler: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    })

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Döküman bulunamadı" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: document
    })

  } catch (error) {
    console.error("Document GET error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Döküman getirilemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// PUT /api/documents/[id] - Update document by ID
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Döküman ID gereklidir" },
        { status: 400 }
      )
    }

    // Validate input data
    const validatedData = documentUpdateSchema.parse(body)

    // Check if document exists
    const existingDocument = await prisma.document.findUnique({
      where: { id }
    })

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, error: "Döküman bulunamadı" },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: any = {
      ...validatedData,
      updatedAt: new Date()
    }

    // Convert date strings to Date objects if provided
    if (validatedData.expiryDate !== undefined) {
      updateData.expiryDate = validatedData.expiryDate ? new Date(validatedData.expiryDate) : null
    }

    // Update document
    const updatedDocument = await prisma.document.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        cariler: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: "Döküman başarıyla güncellendi",
      data: updatedDocument
    })

  } catch (error) {
    console.error("Document PUT error:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Geçersiz veri",
          details: error.issues.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message
          }))
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        error: "Döküman güncellenemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// DELETE /api/documents/[id] - Delete document by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Döküman ID gereklidir" },
        { status: 400 }
      )
    }

    // Check if document exists
    const existingDocument = await prisma.document.findUnique({
      where: { id }
    })

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, error: "Döküman bulunamadı" },
        { status: 404 }
      )
    }

    // Check if document can be deleted (not approved)
    if (existingDocument.status === "APPROVED") {
      return NextResponse.json(
        { success: false, error: "Onaylanmış dökümanlar silinemez" },
        { status: 400 }
      )
    }

    // No related records to delete for basic Document model

    // Delete document
    await prisma.document.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: "Döküman başarıyla silindi"
    })

  } catch (error) {
    console.error("Document DELETE error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Döküman silinemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// POST /api/documents/[id] - Archive document
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Döküman ID gereklidir" },
        { status: 400 }
      )
    }

    // Check if document exists
    const existingDocument = await prisma.document.findUnique({
      where: { id }
    })

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, error: "Döküman bulunamadı" },
        { status: 404 }
      )
    }

    // Set document as rejected (closest to archive)
    const rejectedDocument = await prisma.document.update({
      where: { id },
      data: {
        status: "REJECTED",
        updatedAt: new Date()
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: "Döküman başarıyla reddedildi",
      data: rejectedDocument
    })

  } catch (error) {
    console.error("Document archive POST error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Döküman reddedilemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}