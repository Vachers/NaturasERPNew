import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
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

    const client = await getDbClient()

    try {
      // Build WHERE clause
      const conditions: string[] = []
      const values: any[] = []
      let paramIndex = 1

      if (search) {
        conditions.push(`(
          d.title ILIKE $${paramIndex} OR 
          d.description ILIKE $${paramIndex} OR 
          $${paramIndex + 1} = ANY(d.tags)
        )`)
        values.push(`%${search}%`, search)
        paramIndex += 2
      }

      if (type) {
        conditions.push(`d.type = $${paramIndex}`)
        values.push(type)
        paramIndex++
      }

      if (status) {
        conditions.push(`d.status = $${paramIndex}`)
        values.push(status)
        paramIndex++
      }

      if (category) {
        conditions.push(`d.category = $${paramIndex}`)
        values.push(category)
        paramIndex++
      }

      if (departmentId) {
        conditions.push(`d."departmentId" = $${paramIndex}`)
        values.push(departmentId)
        paramIndex++
      }

      if (createdById) {
        conditions.push(`d."createdById" = $${paramIndex}`)
        values.push(createdById)
        paramIndex++
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

      // Get total count
      const countQuery = `SELECT COUNT(*) as count FROM documents d ${whereClause}`
      const countResult = await client.query(countQuery, values)
      const total = parseInt(countResult.rows[0].count)

      // Fetch documents with relations
      const documentsQuery = `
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
        ${whereClause}
        ORDER BY d."${sortBy}" ${sortOrder.toUpperCase()}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `
      values.push(limit, skip)
      
      const documentsResult = await client.query(documentsQuery, values)
      const documents = documentsResult.rows

      await client.end()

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
      await client.end()
      throw error
    }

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
    
    const validatedData = documentSchema.parse(body)
    const client = await getDbClient()

    try {
      // Create document
      const insertQuery = `
        INSERT INTO documents (
          title, description, type, category, "filePath", "fileSize", "fileType",
          tags, status, "createdById", "departmentId", "expiryDate", "isPublic",
          version, "createdAt", "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
        RETURNING *
      `
      
      const documentResult = await client.query(insertQuery, [
        validatedData.title,
        validatedData.description || null,
        validatedData.type,
        validatedData.category,
        validatedData.filePath || null,
        validatedData.fileSize || null,
        validatedData.fileType || null,
        validatedData.tags || [],
        validatedData.status,
        validatedData.createdById,
        validatedData.departmentId || null,
        validatedData.expiryDate ? new Date(validatedData.expiryDate) : null,
        validatedData.isPublic,
        validatedData.version
      ])

      const document = documentResult.rows[0]

      // Fetch relations
      const relationsQuery = `
        SELECT 
          d.*,
          json_build_object('id', u.id, 'name', u.name, 'email', u.email) as "createdBy",
          json_build_object('id', c.id, 'name', c.name, 'code', c.code) as cariler
        FROM documents d
        LEFT JOIN users u ON d."createdById" = u.id
        LEFT JOIN cariler c ON d."cariId" = c.id
        WHERE d.id = $1
      `
      const fullDocResult = await client.query(relationsQuery, [document.id])
      
      await client.end()

      return NextResponse.json({
        success: true,
        message: "Döküman başarıyla oluşturuldu",
        data: fullDocResult.rows[0]
      }, { status: 201 })
    } catch (error) {
      await client.end()
      throw error
    }

  } catch (error) {
    console.error("Document POST error:", error)
    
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

    const client = await getDbClient()

    try {
      // Build update query
      const setFields: string[] = []
      const updateValues: any[] = []
      let paramIndex = 1

      Object.entries(validUpdates).forEach(([key, value]) => {
        setFields.push(`"${key}" = $${paramIndex}`)
        updateValues.push(value)
        paramIndex++
      })

      setFields.push(`"updatedAt" = NOW()`)
      updateValues.push(ids)

      const updateQuery = `
        UPDATE documents 
        SET ${setFields.join(', ')}
        WHERE id = ANY($${paramIndex})
      `

      const result = await client.query(updateQuery, updateValues)
      await client.end()

      return NextResponse.json({
        success: true,
        message: `${result.rowCount} döküman güncellendi`,
        data: { updatedCount: result.rowCount }
      })
    } catch (error) {
      await client.end()
      throw error
    }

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

    const client = await getDbClient()

    try {
      // Check if documents exist and can be deleted
      const checkQuery = `
        SELECT id FROM documents 
        WHERE id = ANY($1) AND status != 'APPROVED'
      `
      const checkResult = await client.query(checkQuery, [ids])

      if (checkResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Silinecek döküman bulunamadı" },
          { status: 404 }
        )
      }

      const idsToDelete = checkResult.rows.map(r => r.id)

      // Delete documents
      const deleteQuery = `DELETE FROM documents WHERE id = ANY($1)`
      const deleteResult = await client.query(deleteQuery, [idsToDelete])
      
      await client.end()

      return NextResponse.json({
        success: true,
        message: `${deleteResult.rowCount} döküman silindi`,
        data: { deletedCount: deleteResult.rowCount }
      })
    } catch (error) {
      await client.end()
      throw error
    }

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