import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Document validation schema
const documentSchema = z.object({
  title: z.string().min(1, "Başlık gereklidir"),
  description: z.string().optional(),
  type: z.enum(["CONTRACT", "INVOICE", "REPORT", "CERTIFICATE", "OTHER"]),
  category: z.string().min(1, "Kategori gereklidir"),
  filePath: z.string().optional(),
  fileSize: z.number().optional(),
  fileType: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED", "ARCHIVED"]).default("DRAFT"),
  createdById: z.string().min(1, "Oluşturan kullanıcı gereklidir"),
  departmentId: z.string().optional(),
  expiryDate: z.string().datetime().optional(),
  isPublic: z.boolean().default(false),
  version: z.number().default(1)
})

// GET /api/documents - Fetch all documents with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const type = searchParams.get("type")
    const status = searchParams.get("status")
    const category = searchParams.get("category")
    const departmentId = searchParams.get("departmentId")
    const createdById = searchParams.get("createdById")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    const skip = (page - 1) * limit

    // Build where clause for filtering
    const where: any = {}
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { tags: { hasSome: [search] } }
      ]
    }

    if (type) where.type = type
    if (status) where.status = status
    if (category) where.category = category
    if (departmentId) where.departmentId = departmentId
    if (createdById) where.createdById = createdById

    // Fetch documents with relations
    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          department: {
            select: {
              id: true,
              name: true
            }
          },
          documentVersions: {
            orderBy: { version: "desc" },
            take: 1,
            select: {
              id: true,
              version: true,
              filePath: true,
              fileSize: true,
              fileType: true,
              uploadedAt: true
            }
          },
          documentReviews: {
            include: {
              reviewer: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            },
            orderBy: { reviewedAt: "desc" },
            take: 5
          }
        }
      }),
      prisma.document.count({ where })
    ])

    const totalPages = Math.ceil(total / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return NextResponse.json({
      success: true,
      data: {
        documents,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage,
          hasPrevPage
        }
      }
    })

  } catch (error) {
    console.error("Documents GET error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Dökümanlar getirilemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// POST /api/documents - Create new document
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input data
    const validatedData = documentSchema.parse(body)

    // Convert date strings to Date objects if provided
    const documentData: any = {
      ...validatedData,
      expiryDate: validatedData.expiryDate ? new Date(validatedData.expiryDate) : null
    }

    // Create document
    const document = await prisma.document.create({
      data: documentData,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        department: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: "Döküman başarıyla oluşturuldu",
      data: document
    }, { status: 201 })

  } catch (error) {
    console.error("Document POST error:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Geçersiz veri",
          details: error.errors.map((e: any) => ({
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
        error: "Döküman oluşturulamadı",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// PUT /api/documents - Bulk update documents
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { ids, updates } = body

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "Geçerli döküman ID'leri gereklidir" },
        { status: 400 }
      )
    }

    // Validate update data
    const allowedUpdates = ['status', 'category', 'tags', 'isPublic', 'departmentId']
    const validUpdates: any = {}
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        validUpdates[key] = value
      }
    }

    if (Object.keys(validUpdates).length === 0) {
      return NextResponse.json(
        { success: false, error: "Güncellenecek geçerli alan bulunamadı" },
        { status: 400 }
      )
    }

    // Update documents
    const updatedDocuments = await prisma.document.updateMany({
      where: {
        id: { in: ids }
      },
      data: {
        ...validUpdates,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message: `${updatedDocuments.count} döküman güncellendi`,
      data: { updatedCount: updatedDocuments.count }
    })

  } catch (error) {
    console.error("Documents PUT error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Dökümanlar güncellenemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// DELETE /api/documents - Bulk delete documents
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const idsParam = searchParams.get("ids")
    
    if (!idsParam) {
      return NextResponse.json(
        { success: false, error: "Döküman ID'leri gereklidir" },
        { status: 400 }
      )
    }

    const ids = idsParam.split(",").filter(id => id.trim())
    
    if (ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "Geçerli döküman ID'leri gereklidir" },
        { status: 400 }
      )
    }

    // Check if documents exist and can be deleted
    const documentsToDelete = await prisma.document.findMany({
      where: {
        id: { in: ids },
        status: { not: "ARCHIVED" } // Don't allow deleting archived documents
      }
    })

    if (documentsToDelete.length === 0) {
      return NextResponse.json(
        { success: false, error: "Silinecek döküman bulunamadı" },
        { status: 404 }
      )
    }

    // Delete document versions and reviews first
    await prisma.documentVersion.deleteMany({
      where: { documentId: { in: ids } }
    })

    await prisma.documentReview.deleteMany({
      where: { documentId: { in: ids } }
    })

    // Delete documents
    const deletedDocuments = await prisma.document.deleteMany({
      where: {
        id: { in: documentsToDelete.map(d => d.id) }
      }
    })

    return NextResponse.json({
      success: true,
      message: `${deletedDocuments.count} döküman silindi`,
      data: { deletedCount: deletedDocuments.count }
    })

  } catch (error) {
    console.error("Documents DELETE error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Dökümanlar silinemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}