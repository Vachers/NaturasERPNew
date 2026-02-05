import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

// Task validation schema
const taskSchema = z.object({
  title: z.string().min(1, "Başlık gereklidir"),
  description: z.string().optional(),
  status: z.enum(["OPEN", "IN_PROGRESS", "REVIEW", "COMPLETED", "CANCELLED"]).default("OPEN"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  type: z.enum(["TASK", "BUG", "FEATURE"]).default("TASK"),
  assignedTo: z.string().optional(),
  dueDate: z.string().datetime().optional()
})

// GET /api/tasks - Fetch all tasks with filtering and pagination
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const type = searchParams.get("type")
    const assignedTo = searchParams.get("assignedTo")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase()

    const skip = (page - 1) * limit

    // Build where clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (search) {
      conditions.push(`(t.title ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (status) {
      conditions.push(`t.status = $${paramIndex}`)
      values.push(status)
      paramIndex++
    }

    if (priority) {
      conditions.push(`t.priority = $${paramIndex}`)
      values.push(priority)
      paramIndex++
    }

    if (type) {
      conditions.push(`t.type = $${paramIndex}`)
      values.push(type)
      paramIndex++
    }

    if (assignedTo) {
      conditions.push(`t."assignedTo" = $${paramIndex}`)
      values.push(assignedTo)
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Fetch tasks
    const query = `
      SELECT 
        t.*,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'email', u.email
        ) as "assignedToUser"
      FROM tasks t
      LEFT JOIN users u ON t."assignedTo" = u.id
      ${whereClause}
      ORDER BY t."${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, skip)

    const result = await client.query(query, values)
    const tasks = result.rows

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM tasks t ${whereClause}`
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3))
    const total = parseInt(countResult.rows[0].count)

    // Get statistics
    const statsQuery = `
      SELECT 
        status,
        COUNT(*) as count
      FROM tasks t
      ${whereClause}
      GROUP BY status
    `
    const statsResult = await client.query(statsQuery, values.slice(0, paramIndex - 3))
    
    const statistics = {
      total,
      byStatus: statsResult.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count)
        return acc
      }, {} as Record<string, number>)
    }

    await client.end()

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      success: true,
      data: {
        tasks,
        statistics,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    })

  } catch (error) {
    console.error("Tasks GET error:", error)
    await client.end()
    return NextResponse.json(
      { 
        success: false, 
        error: "Görevler getirilemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create new task
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = taskSchema.parse(body)

    // Validate assignee exists if provided
    if (validatedData.assignedTo) {
      const assigneeResult = await client.query(
        'SELECT id FROM users WHERE id = $1',
        [validatedData.assignedTo]
      )
      if (assigneeResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Atanan kullanıcı bulunamadı" },
          { status: 400 }
        )
      }
    }

    // Create task
    const taskResult = await client.query(
      `INSERT INTO tasks (
        title, description, status, priority, type, "assignedTo", "dueDate",
        "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING *`,
      [
        validatedData.title,
        validatedData.description || null,
        validatedData.status,
        validatedData.priority,
        validatedData.type,
        validatedData.assignedTo || null,
        validatedData.dueDate ? new Date(validatedData.dueDate) : null
      ]
    )

    const task = taskResult.rows[0]

    // Get full data with user
    if (task.assignedTo) {
      const userResult = await client.query(
        'SELECT id, name, email FROM users WHERE id = $1',
        [task.assignedTo]
      )
      task.assignedToUser = userResult.rows[0] || null
    }

    await client.end()

    return NextResponse.json({
      success: true,
      message: "Görev başarıyla oluşturuldu",
      data: task
    }, { status: 201 })

  } catch (error) {
    console.error("Task POST error:", error)
    await client.end()
    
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
        error: "Görev oluşturulamadı",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// PUT /api/tasks - Bulk update tasks
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const { ids, updates } = body

    if (!Array.isArray(ids) || ids.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Geçerli görev ID'leri gereklidir" },
        { status: 400 }
      )
    }

    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    const allowedUpdates = ['status', 'priority', 'assignedTo', 'dueDate']
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        if (key === 'dueDate' && value) {
          updateFields.push(`"${key}" = $${paramIndex}`)
          updateValues.push(new Date(value as string))
        } else {
          updateFields.push(`"${key}" = $${paramIndex}`)
          updateValues.push(value)
        }
        paramIndex++
      }
    }

    if (updateFields.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Güncellenecek geçerli alan bulunamadı" },
        { status: 400 }
      )
    }

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(ids)

    const updateQuery = `
      UPDATE tasks 
      SET ${updateFields.join(', ')}
      WHERE id = ANY($${paramIndex})
    `

    const result = await client.query(updateQuery, updateValues)
    await client.end()

    return NextResponse.json({
      success: true,
      message: `${result.rowCount} görev güncellendi`,
      data: { updatedCount: result.rowCount }
    })

  } catch (error) {
    console.error("Tasks PUT error:", error)
    await client.end()
    return NextResponse.json(
      { 
        success: false, 
        error: "Görevler güncellenemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// DELETE /api/tasks - Bulk delete tasks
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const idsParam = searchParams.get("ids")
    
    if (!idsParam) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Görev ID'leri gereklidir" },
        { status: 400 }
      )
    }

    const ids = idsParam.split(",").filter(id => id.trim())
    
    if (ids.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Geçerli görev ID'leri gereklidir" },
        { status: 400 }
      )
    }

    // Check if tasks exist and can be deleted
    const checkResult = await client.query(
      'SELECT id FROM tasks WHERE id = ANY($1) AND status != $2',
      [ids, 'COMPLETED']
    )

    if (checkResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Silinecek görev bulunamadı" },
        { status: 404 }
      )
    }

    const tasksToDelete = checkResult.rows.map(r => r.id)

    // Delete tasks
    const deleteResult = await client.query(
      'DELETE FROM tasks WHERE id = ANY($1)',
      [tasksToDelete]
    )

    await client.end()

    return NextResponse.json({
      success: true,
      message: `${deleteResult.rowCount} görev silindi`,
      data: { deletedCount: deleteResult.rowCount }
    })

  } catch (error) {
    console.error("Tasks DELETE error:", error)
    await client.end()
    return NextResponse.json(
      { 
        success: false, 
        error: "Görevler silinemedi",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}
