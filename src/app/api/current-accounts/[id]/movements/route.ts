import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { transformDbMovementsToFrontend } from "@/lib/current-accounts-transformer"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    console.log(`🔄 Fetching movements for account: ${id}`)
    
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "20")
    const type = searchParams.get("type") || "all"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build where conditions
    const where: any = { cariId: id }
    
    if (type !== "all") {
      where.type = type.toUpperCase()
    }
    
    if (startDate || endDate) {
      where.date = {}
      if (startDate) {
        where.date.gte = new Date(startDate)
      }
      if (endDate) {
        where.date.lte = new Date(endDate)
      }
    }

    // Get total count
    const totalCount = await prisma.cari_movements.count({ where })

    // Get paginated movements
    const movements = await prisma.cari_movements.findMany({
      where,
      orderBy: { date: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    console.log(`📊 Found ${movements.length} movements for account ${id}`)

    // Calculate running balance for all movements
    const allMovements = await prisma.cari_movements.findMany({
      where: { cariId: id },
      orderBy: { date: 'asc' }
    })

    let runningBalance = 0
    const movementsWithBalance = allMovements.map(movement => {
      if (movement.type === "BORC") {
        runningBalance -= movement.amount
      } else {
        runningBalance += movement.amount
      }
      return {
        ...movement,
        balance: runningBalance
      }
    })

    // Transform movements to frontend format
    const transformedMovements = transformDbMovementsToFrontend(movements)
    
    // Add running balance to transformed movements
    const pageMovements = transformedMovements.map(m => {
      const withBalance = movementsWithBalance.find(mb => mb.id === m.id)
      return {
        ...m,
        runningBalance: withBalance?.balance || 0
      }
    })

    const response = {
      success: true,
      data: pageMovements,
      summary: {
        totalDebit: allMovements
          .filter(m => m.type === "BORC")
          .reduce((sum, m) => sum + m.amount, 0),
        totalCredit: allMovements
          .filter(m => m.type === "ALACAK")
          .reduce((sum, m) => sum + m.amount, 0),
        balance: runningBalance
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    }

    console.log(`✅ Successfully returning ${pageMovements.length} movements`)
    return NextResponse.json(response)
  } catch (error) {
    console.error("❌ Error fetching movements:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch movements",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()

    console.log(`🔄 Creating movement for account: ${id}`)
    console.log(`📝 Movement data:`, body)

    // Verify cari exists
    const cari = await prisma.cariler.findUnique({
      where: { id }
    })

    if (!cari) {
      console.log(`❌ Account not found: ${id}`)
      return NextResponse.json(
        {
          success: false,
          error: "Account not found"
        },
        { status: 404 }
      )
    }

    // Create movement
    const movement = await prisma.cari_movements.create({
      data: {
        cariId: id,
        type: body.type.toUpperCase(),
        description: body.description,
        amount: body.amount,
        date: body.date ? new Date(body.date) : new Date(),
        reference: body.reference || null
      }
    })

    console.log(`✅ Movement created: ${movement.id}`)

    // Update cari current balance
    const allMovements = await prisma.cari_movements.findMany({
      where: { cariId: id }
    })

    const balance = allMovements.reduce((acc, m) => {
      if (m.type === "BORC") {
        return acc - m.amount
      } else {
        return acc + m.amount
      }
    }, 0)

    // Update current balance in cariler table
    await prisma.cariler.update({
      where: { id },
      data: { currentBalance: Math.abs(balance) }
    })

    // Transform the movement to frontend format
    const transformedMovement = transformDbMovementsToFrontend([movement])[0]

    const response = {
      success: true,
      data: transformedMovement,
      message: "Movement created successfully"
    }

    console.log(`📊 Updated account balance: ${Math.abs(balance)}`)
    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    console.error("❌ Error creating movement:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create movement",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
