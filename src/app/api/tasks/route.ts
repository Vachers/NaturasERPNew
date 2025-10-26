import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Task validation schema
const taskSchema = z.object({
  title: z.string().min(1, "Başlık gereklidir"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "COMPLETED", "CANCELLED"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  type: z.enum(["BUG", "FEATURE", "IMPROVEMENT", "TASK", "RESEARCH"]).default("TASK"),
  assigneeId: z.string().optional(),
  reporterId: z.string().min(1, "Reporter ID gereklidir"),
  projectId: z.string().optional(),
  departmentId: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  estimatedHours: z.number().positive().optional(),
  actualHours: z.number().positive().optional(),
  tags: z.array(z.string()).optional(),
  parentTaskId: z.string().optional()
})

// GET /api/tasks - Fetch all tasks with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const type = searchParams.get("type")
    const assigneeId = searchParams.get("assigneeId")
    const reporterId = searchParams.get("reporterId")
    const projectId = searchParams.get("projectId")
    const departmentId = searchParams.get("departmentId")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"
    const includeSubtasks = searchParams.get("includeSubtasks") === "true"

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

    if (status) where.status = status
    if (priority) where.priority = priority
    if (type) where.type = type
    if (assigneeId) where.assigneeId = assigneeId
    if (reporterId) where.reporterId = reporterId
    if (projectId) where.projectId = projectId
    if (departmentId) where.departmentId = departmentId

    // Only get parent tasks unless includeSubtasks is true
    if (!includeSubtasks) {
      where.parentTaskId = null
    }

    // Fetch tasks with relations
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          },
          reporter: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              description: true,
              status: true
            }
          },
          department: {
            select: {
              id: true,
              name: true
            }
          },
          parentTask: {
            select: {
              id: true,
              title: true,
              status: true
            }
          },
          subtasks: {
            select: {
              id: true,
              title: true,
              status: true,
              priority: true,
              assigneeId: true
            },
            orderBy: { createdAt: "asc" }
          },
          taskComments: {
            include: {
              author: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatar: true
                }
              }
            },
            orderBy: { createdAt: "desc" },
            take: 5
          },
          taskTimeEntries: {
            select: {
              id: true,
              hours: true,
              description: true,
              date: true,
              userId: true
            },
            orderBy: { date: "desc" },
            take: 5
          }
        }
      }),
      prisma.task.count({ where })
    ])

    const totalPages = Math.ceil(total / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    // Calculate task statistics
    const taskStats = await prisma.task.groupBy({
      by: ['status'],
      where: projectId ? { projectId } : {},
      _count: true
    })

    const statistics = {
      total,
      byStatus: taskStats.reduce((acc, stat) => {
        acc[stat.status] = stat._count
        return acc
      }, {} as Record<string, number>)
    }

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
          hasNextPage,
          hasPrevPage
        }
      }
    })

  } catch (error) {
    console.error("Tasks GET error:", error)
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
  try {
    const body = await request.json()
    
    // Validate input data
    const validatedData = taskSchema.parse(body)

    // Convert date strings to Date objects if provided
    const taskData: any = {
      ...validatedData,
      dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null
    }

    // Validate assignee exists if provided
    if (taskData.assigneeId) {
      const assignee = await prisma.user.findUnique({
        where: { id: taskData.assigneeId }
      })
      if (!assignee) {
        return NextResponse.json(
          { success: false, error: "Atanan kullanıcı bulunamadı" },
          { status: 400 }
        )
      }
    }

    // Validate reporter exists
    const reporter = await prisma.user.findUnique({
      where: { id: taskData.reporterId }
    })
    if (!reporter) {
      return NextResponse.json(
        { success: false, error: "Rapor eden kullanıcı bulunamadı" },
        { status: 400 }
      )
    }

    // Validate project exists if provided
    if (taskData.projectId) {
      const project = await prisma.project.findUnique({
        where: { id: taskData.projectId }
      })
      if (!project) {
        return NextResponse.json(
          { success: false, error: "Proje bulunamadı" },
          { status: 400 }
        )
      }
    }

    // Validate parent task exists if provided
    if (taskData.parentTaskId) {
      const parentTask = await prisma.task.findUnique({
        where: { id: taskData.parentTaskId }
      })
      if (!parentTask) {
        return NextResponse.json(
          { success: false, error: "Üst görev bulunamadı" },
          { status: 400 }
        )
      }
    }

    // Create task
    const task = await prisma.task.create({
      data: taskData,
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        project: {
          select: {
            id: true,
            name: true,
            status: true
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
      message: "Görev başarıyla oluşturuldu",
      data: task
    }, { status: 201 })

  } catch (error) {
    console.error("Task POST error:", error)
    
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
        error: "Görev oluşturulamadı",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// PUT /api/tasks - Bulk update tasks
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { ids, updates } = body

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "Geçerli görev ID'leri gereklidir" },
        { status: 400 }
      )
    }

    // Validate update data
    const allowedUpdates = ['status', 'priority', 'assigneeId', 'projectId', 'departmentId', 'tags', 'dueDate']
    const validUpdates: any = {}
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        if (key === 'dueDate' && value) {
          validUpdates[key] = new Date(value as string)
        } else {
          validUpdates[key] = value
        }
      }
    }

    if (Object.keys(validUpdates).length === 0) {
      return NextResponse.json(
        { success: false, error: "Güncellenecek geçerli alan bulunamadı" },
        { status: 400 }
      )
    }

    // Update tasks
    const updatedTasks = await prisma.task.updateMany({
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
      message: `${updatedTasks.count} görev güncellendi`,
      data: { updatedCount: updatedTasks.count }
    })

  } catch (error) {
    console.error("Tasks PUT error:", error)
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
  try {
    const { searchParams } = new URL(request.url)
    const idsParam = searchParams.get("ids")
    
    if (!idsParam) {
      return NextResponse.json(
        { success: false, error: "Görev ID'leri gereklidir" },
        { status: 400 }
      )
    }

    const ids = idsParam.split(",").filter(id => id.trim())
    
    if (ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "Geçerli görev ID'leri gereklidir" },
        { status: 400 }
      )
    }

    // Check if tasks exist and can be deleted
    const tasksToDelete = await prisma.task.findMany({
      where: {
        id: { in: ids },
        status: { not: "COMPLETED" } // Don't allow deleting completed tasks
      }
    })

    if (tasksToDelete.length === 0) {
      return NextResponse.json(
        { success: false, error: "Silinecek görev bulunamadı" },
        { status: 404 }
      )
    }

    // Delete related records first
    await prisma.taskComment.deleteMany({
      where: { taskId: { in: ids } }
    })

    await prisma.taskTimeEntry.deleteMany({
      where: { taskId: { in: ids } }
    })

    // Delete tasks
    const deletedTasks = await prisma.task.deleteMany({
      where: {
        id: { in: tasksToDelete.map(t => t.id) }
      }
    })

    return NextResponse.json({
      success: true,
      message: `${deletedTasks.count} görev silindi`,
      data: { deletedCount: deletedTasks.count }
    })

  } catch (error) {
    console.error("Tasks DELETE error:", error)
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