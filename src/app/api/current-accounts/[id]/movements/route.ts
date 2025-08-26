import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "20")
    const type = searchParams.get("type") || "all"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build where conditions
    const where: any = { cariId: params.id }
    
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
    const totalCount = await db.cariMovement.count({ where })

    // Get paginated movements
    const movements = await db.cariMovement.findMany({
      where,
      orderBy: { date: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    // Calculate running balance
    const allMovements = await db.cariMovement.findMany({
      where: { cariId: params.id },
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

    // Get current page movements with balance
    const pageMovements = movements.map(m => {
      const withBalance = movementsWithBalance.find(mb => mb.id === m.id)
      return withBalance || m
    })

    return NextResponse.json({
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
    })
  } catch (error) {
    console.error("Error fetching cari movements:", error)
    return NextResponse.json(
      { error: "Failed to fetch movements" },
      { status: 500 }
    )
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()

    // Verify cari exists
    const cari = await db.cari.findUnique({
      where: { id: params.id }
    })

    if (!cari) {
      return NextResponse.json(
        { error: "Cari not found" },
        { status: 404 }
      )
    }

    // Create movement
    const movement = await db.cariMovement.create({
      data: {
        cariId: params.id,
        type: body.type.toUpperCase(),
        description: body.description,
        amount: body.amount,
        date: body.date ? new Date(body.date) : new Date(),
        reference: body.reference || null
      }
    })

    // Update cari current debt
    const allMovements = await db.cariMovement.findMany({
      where: { cariId: params.id }
    })

    const balance = allMovements.reduce((acc, m) => {
      if (m.type === "BORC") {
        return acc - m.amount
      } else {
        return acc + m.amount
      }
    }, 0)

    await db.cari.update({
      where: { id: params.id },
      data: { currentDebt: Math.abs(balance) }
    })

    return NextResponse.json(movement, { status: 201 })
  } catch (error) {
    console.error("Error creating movement:", error)
    return NextResponse.json(
      { error: "Failed to create movement" },
      { status: 500 }
    )
  }
}
