import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { transformDbMovementsToFrontend } from "@/lib/current-accounts-transformer"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "20")
    const type = searchParams.get("type") || "all"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    const conditions: string[] = ['"cariId" = $1']
    const params2: any[] = [id]
    let idx = 2
    if (type !== "all") { conditions.push('type = $' + idx); params2.push(type.toUpperCase()); idx++ }
    if (startDate) { conditions.push('date >= $' + idx); params2.push(new Date(startDate)); idx++ }
    if (endDate) { conditions.push('date <= $' + idx); params2.push(new Date(endDate)); idx++ }
    const wh = conditions.join(' AND ')

    const [countRes, movRes, allMovRes] = await Promise.all([
      client.query('SELECT COUNT(*) FROM cari_movements WHERE ' + wh, params2),
      client.query('SELECT * FROM cari_movements WHERE ' + wh + ' ORDER BY date DESC LIMIT $' + idx + ' OFFSET $' + (idx+1), [...params2, pageSize, (page-1)*pageSize]),
      client.query('SELECT * FROM cari_movements WHERE "cariId" = $1 ORDER BY date ASC', [id])
    ])

    const totalCount = parseInt(countRes.rows[0].count)
    let runningBalance = 0
    const movementsWithBalance = allMovRes.rows.map((m: any) => {
      runningBalance += m.type === "BORC" ? -m.amount : m.amount
      return { ...m, balance: runningBalance }
    })

    const transformedMovements = transformDbMovementsToFrontend(movRes.rows)
    const pageMovements = transformedMovements.map((m: any) => {
      const wb = movementsWithBalance.find((mb: any) => mb.id === m.id)
      return { ...m, runningBalance: wb?.balance || 0 }
    })

    await client.end()
    return NextResponse.json({
      success: true, data: pageMovements,
      summary: {
        totalDebit: allMovRes.rows.filter((m: any) => m.type === "BORC").reduce((s: number, m: any) => s + m.amount, 0),
        totalCredit: allMovRes.rows.filter((m: any) => m.type === "ALACAK").reduce((s: number, m: any) => s + m.amount, 0),
        balance: runningBalance
      },
      pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) }
    })
  } catch (error) {
    await client.end()
    console.error("Error fetching movements:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch movements", details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const body = await req.json()

    const cariRes = await client.query('SELECT id FROM cariler WHERE id = $1', [id])
    if (cariRes.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Account not found" }, { status: 404 })
    }

    const movRes = await client.query(
      `INSERT INTO cari_movements (id, "cariId", type, description, amount, date, reference, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW(), NOW()) RETURNING *`,
      [id, body.type.toUpperCase(), body.description, body.amount, body.date ? new Date(body.date) : new Date(), body.reference || null]
    )

    // Recalculate balance
    const allMovRes = await client.query('SELECT type, amount FROM cari_movements WHERE "cariId" = $1', [id])
    const balance = allMovRes.rows.reduce((acc: number, m: any) => m.type === "BORC" ? acc - m.amount : acc + m.amount, 0)
    await client.query('UPDATE cariler SET "currentBalance" = $1 WHERE id = $2', [Math.abs(balance), id])

    const transformedMovement = transformDbMovementsToFrontend([movRes.rows[0]])[0]
    await client.end()
    return NextResponse.json({ success: true, data: transformedMovement, message: "Movement created successfully" }, { status: 201 })
  } catch (error) {
    await client.end()
    console.error("Error creating movement:", error)
    return NextResponse.json({ success: false, error: "Failed to create movement", details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
