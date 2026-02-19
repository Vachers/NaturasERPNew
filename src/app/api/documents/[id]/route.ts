import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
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

    const client = await getDbClient()

    try {
      const documentQuery = `
        SELECT 
          d.*,
          json_build_object(
            'id', u.id,
            'name', u.name,
            'email', u.email
          ) as "createdBy",
          json_build_object(
            'id', c.id,
            'name', c.name,
            'code', c.code
          ) as cariler
        FROM documents d
        LEFT JOIN users u ON d."createdById" = u.id
        LEFT JOIN cariler c ON d."cariId" = c.id
        WHERE d.id = $1
      `
      
      const result = await client.query(documentQuery, [id])
      await client.end()

      if (result.rows.length === 0) {
        return NextResponse.json(
          { success: false, error: "Döküman bulunamadı" },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        data: result.rows[0]
      })
    } catch (error) {
      await client.end()
      throw error
    }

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

    const validatedData = documentUpdateSchema.parse(body)
    const client = await getDbClient()

    try {
      // Check if document exists
      const checkResult = await client.query('SELECT id, status FROM documents WHERE id = $1', [id])

      if (checkResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Döküman bulunamadı" },
          { status: 404 }
        )
      }

      // Build update query
      const updateFields: string[] = []
      const updateValues: any[] = []
      let paramIndex = 1

      Object.entries(validatedData).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key === 'expiryDate') {
            updateFields.push(`"${key}" = $${paramIndex}`)
            updateValues.push(value ? new Date(value as string) : null)
          } else {
            updateFields.push(`"${key}" = $${paramIndex}`)
            updateValues.push(value)
          }
          paramIndex++
        }
      })

      updateFields.push(`"updatedAt" = NOW()`)
      updateValues.push(id)

      const updateQuery = `
        UPDATE documents 
        SET ${updateFields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `

      await client.query(updateQuery, updateValues)

      // Fetch updated document with relations
      const documentQuery = `
        SELECT 
          d.*,
          json_build_object(
            'id', u.id,
            'name', u.name,
            'email', u.email
          ) as "createdBy",
          json_build_object(
            'id', c.id,
            'name', c.name,
            'code', c.code
          ) as cariler
        FROM documents d
        LEFT JOIN users u ON d."createdById" = u.id
        LEFT JOIN cariler c ON d."cariId" = c.id
        WHERE d.id = $1
      `
      
      const result = await client.query(documentQuery, [id])
      await client.end()

      return NextResponse.json({
        success: true,
        message: "Döküman başarıyla güncellendi",
        data: result.rows[0]
      })
    } catch (error) {
      await client.end()
      throw error
    }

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

    const client = await getDbClient()

    try {
      // Check if document exists and can be deleted
      const checkResult = await client.query(
        'SELECT id, status FROM documents WHERE id = $1',
        [id]
      )

      if (checkResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Döküman bulunamadı" },
          { status: 404 }
        )
      }

      const existingDocument = checkResult.rows[0]

      if (existingDocument.status === "APPROVED") {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Onaylanmış dökümanlar silinemez" },
          { status: 400 }
        )
      }

      // Delete document
      await client.query('DELETE FROM documents WHERE id = $1', [id])
      await client.end()

      return NextResponse.json({
        success: true,
        message: "Döküman başarıyla silindi"
      })
    } catch (error) {
      await client.end()
      throw error
    }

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

    const client = await getDbClient()

    try {
      // Check if document exists
      const checkResult = await client.query('SELECT id FROM documents WHERE id = $1', [id])

      if (checkResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Döküman bulunamadı" },
          { status: 404 }
        )
      }

      // Update document status to REJECTED
      await client.query(
        `UPDATE documents SET status = 'REJECTED', "updatedAt" = NOW() WHERE id = $1`,
        [id]
      )

      // Fetch updated document with relations
      const documentQuery = `
        SELECT 
          d.*,
          json_build_object(
            'id', u.id,
            'name', u.name,
            'email', u.email
          ) as "createdBy"
        FROM documents d
        LEFT JOIN users u ON d."createdById" = u.id
        WHERE d.id = $1
      `
      
      const result = await client.query(documentQuery, [id])
      await client.end()

      return NextResponse.json({
        success: true,
        message: "Döküman başarıyla reddedildi",
        data: result.rows[0]
      })
    } catch (error) {
      await client.end()
      throw error
    }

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