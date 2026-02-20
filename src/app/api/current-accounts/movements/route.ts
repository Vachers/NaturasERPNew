import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const accountId = searchParams.get('accountId')
    const type = searchParams.get('type')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const sortBy = searchParams.get('sortBy') || 'date'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build where clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (accountId) {
      conditions.push('cm."cariId" = $' + paramIndex)
      values.push(accountId)
      paramIndex++
    }
    
    if (type && ['BORC', 'ALACAK'].includes(type)) {
      conditions.push('cm.type = $' + paramIndex)
      values.push(type)
      paramIndex++
    }
    
    if (startDate) {
      conditions.push('cm.date >= $' + paramIndex)
      values.push(new Date(startDate))
      paramIndex++
    }
    
    if (endDate) {
      conditions.push('cm.date <= $' + paramIndex)
      values.push(new Date(endDate))
      paramIndex++
    }
    
    if (search) {
      const p = '$' + paramIndex
      conditions.push('(cm.description ILIKE ' + p + ' OR cm.reference ILIKE ' + p + ' OR c.name ILIKE ' + p + ' OR c.code ILIKE ' + p + ')')
      values.push('%' + search + '%')
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''
    
    // Whitelist sortBy columns
    const allowedSortColumns: Record<string, string> = {
      'date': 'cm."date"',
      'amount': 'cm.amount',
      'type': 'cm.type',
      'createdAt': 'cm."createdAt"',
      'description': 'cm.description',
    }
    const sortColumn = allowedSortColumns[sortBy] || 'cm."date"'
    const sortDir = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC'
    
    // Save param count before adding LIMIT/OFFSET
    const filterParamCount = values.length
    
    // Get total count
    const countQuery = 'SELECT COUNT(*) as count FROM cari_movements cm LEFT JOIN cariler c ON cm."cariId" = c.id ' + whereClause
    const countResult = await client.query(countQuery, values.slice(0, filterParamCount))
    const total = parseInt(countResult.rows[0].count)
    
    // Fetch movements with LIMIT/OFFSET
    const limitParam = '$' + paramIndex
    const offsetParam = '$' + (paramIndex + 1)
    values.push(limit, (page - 1) * limit)
    
    const movementsQuery = 'SELECT cm.*, c.name as "accountName", c.code as "accountCode" FROM cari_movements cm LEFT JOIN cariler c ON cm."cariId" = c.id ' + whereClause + ' ORDER BY ' + sortColumn + ' ' + sortDir + ' LIMIT ' + limitParam + ' OFFSET ' + offsetParam
    
    const movementsResult = await client.query(movementsQuery, values)
    const movements = movementsResult.rows
    
    // Calculate summary statistics
    const statsQuery = 'SELECT COUNT(*) as total, COALESCE(SUM(CASE WHEN type = \'BORC\' THEN amount ELSE 0 END), 0) as "totalDebit", COALESCE(SUM(CASE WHEN type = \'ALACAK\' THEN amount ELSE 0 END), 0) as "totalCredit", COUNT(CASE WHEN type = \'BORC\' THEN 1 END) as "debitCount", COUNT(CASE WHEN type = \'ALACAK\' THEN 1 END) as "creditCount" FROM cari_movements cm LEFT JOIN cariler c ON cm."cariId" = c.id ' + whereClause
    const statsResult = await client.query(statsQuery, values.slice(0, filterParamCount))
    const stats = statsResult.rows[0]
    
    await client.end()
    
    // Transform data to match frontend expectations
    const transformedMovements = movements.map((movement: any) => ({
      id: movement.id,
      currentAccountId: movement.cariId,
      type: movement.type === 'BORC' ? 'DEBIT' : 'CREDIT',
      amount: movement.amount,
      date: movement.date,
      dueDate: movement.dueDate,
      description: movement.description,
      documentType: movement.documentType,
      documentNumber: movement.documentNumber,
      reference: movement.reference,
      paymentMethod: movement.paymentMethod,
      category: movement.category,
      notes: movement.notes,
      isPaid: movement.isPaid || false,
      isOverdue: movement.isOverdue || false,
      runningBalance: movement.runningBalance || 0,
      createdAt: movement.createdAt,
      updatedAt: movement.updatedAt || movement.createdAt,
      account: movement.accountName ? {
        id: movement.cariId,
        name: movement.accountName,
        code: movement.accountCode,
      } : undefined
    }))

    return NextResponse.json({
      success: true,
      movements: transformedMovements,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      statistics: {
        totalDebit: parseFloat(stats.totalDebit),
        totalCredit: parseFloat(stats.totalCredit),
        balance: parseFloat(stats.totalCredit) - parseFloat(stats.totalDebit),
        totalCount: parseInt(stats.total),
        debitCount: parseInt(stats.debitCount),
        creditCount: parseInt(stats.creditCount),
        unpaidCount: 0,
        overdueCount: 0
      }
    })
  } catch (error) {
    console.error('Error fetching movements:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to fetch movements' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['cariId', 'type', 'amount', 'date', 'description']
    for (const field of requiredFields) {
      if (!body[field]) {
        await client.end()
        return NextResponse.json(
          { success: false, error: field + ' is required' },
          { status: 400 }
        )
      }
    }
    
    // Validate type
    if (!['BORC', 'ALACAK'].includes(body.type)) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Invalid movement type' },
        { status: 400 }
      )
    }
    
    // Create movement
    const movementId = 'mov_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
    const insertQuery = 'INSERT INTO cari_movements (id, "cariId", type, amount, date, description, reference, "createdAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING *'
    
    const result = await client.query(insertQuery, [
      movementId,
      body.cariId,
      body.type,
      parseFloat(body.amount),
      new Date(body.date),
      body.description,
      body.reference || null
    ])
    
    const movement = result.rows[0]
    
    // Update cari balance
    const balanceChange = body.type === 'BORC' 
      ? parseFloat(body.amount) 
      : -parseFloat(body.amount)
    
    await client.query(
      'UPDATE cariler SET "currentBalance" = COALESCE("currentBalance", 0) + $1 WHERE id = $2',
      [balanceChange, body.cariId]
    )
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: movement
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating movement:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to create movement' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    if (!body.id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Movement ID is required' },
        { status: 400 }
      )
    }
    
    // Get existing movement to calculate balance difference
    const existingResult = await client.query(
      'SELECT * FROM cari_movements WHERE id = $1',
      [body.id]
    )
    
    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Movement not found' },
        { status: 404 }
      )
    }
    
    const existingMovement = existingResult.rows[0]
    
    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1
    
    if (body.type !== undefined) {
      updateFields.push('type = $' + paramIndex)
      updateValues.push(body.type)
      paramIndex++
    }
    if (body.amount !== undefined) {
      updateFields.push('amount = $' + paramIndex)
      updateValues.push(parseFloat(body.amount))
      paramIndex++
    }
    if (body.date !== undefined) {
      updateFields.push('"date" = $' + paramIndex)
      updateValues.push(new Date(body.date))
      paramIndex++
    }
    if (body.description !== undefined) {
      updateFields.push('description = $' + paramIndex)
      updateValues.push(body.description)
      paramIndex++
    }
    if (body.reference !== undefined) {
      updateFields.push('reference = $' + paramIndex)
      updateValues.push(body.reference)
      paramIndex++
    }
    
    if (updateFields.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      )
    }
    
    updateValues.push(body.id)
    
    const updateQuery = 'UPDATE cari_movements SET ' + updateFields.join(', ') + ' WHERE id = $' + paramIndex + ' RETURNING *'
    
    const updateResult = await client.query(updateQuery, updateValues)
    const updatedMovement = updateResult.rows[0]
    
    // Update cari balance if amount or type changed
    if (body.amount !== undefined || body.type !== undefined) {
      const oldEffect = existingMovement.type === 'BORC'
        ? existingMovement.amount
        : -existingMovement.amount
      
      const newEffect = updatedMovement.type === 'BORC'
        ? updatedMovement.amount
        : -updatedMovement.amount
      
      const balanceDiff = newEffect - oldEffect
      
      if (balanceDiff !== 0) {
        await client.query(
          'UPDATE cariler SET "currentBalance" = COALESCE("currentBalance", 0) + $1 WHERE id = $2',
          [balanceDiff, existingMovement.cariId]
        )
      }
    }
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: updatedMovement
    })
  } catch (error) {
    console.error('Error updating movement:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to update movement' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')
    
    if (!id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Movement ID is required' },
        { status: 400 }
      )
    }
    
    // Get movement to update balance
    const movementResult = await client.query(
      'SELECT * FROM cari_movements WHERE id = $1',
      [id]
    )
    
    if (movementResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Movement not found' },
        { status: 404 }
      )
    }
    
    const movement = movementResult.rows[0]
    
    // Delete movement
    await client.query('DELETE FROM cari_movements WHERE id = $1', [id])
    
    // Update cari balance
    const balanceChange = movement.type === 'BORC'
      ? -movement.amount
      : movement.amount
    
    await client.query(
      'UPDATE cariler SET "currentBalance" = COALESCE("currentBalance", 0) + $1 WHERE id = $2',
      [balanceChange, movement.cariId]
    )
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      message: 'Movement deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting movement:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to delete movement' },
      { status: 500 }
    )
  }
}
