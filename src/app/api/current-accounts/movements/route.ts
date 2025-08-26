import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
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
    const isPaid = searchParams.get('isPaid')
    const sortBy = searchParams.get('sortBy') || 'date'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build where clause
    const where: any = {}
    
    if (accountId) {
      where.cariId = accountId
    }
    
    if (type && ['BORC', 'ALACAK'].includes(type)) {
      where.type = type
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
    
    if (isPaid !== null && isPaid !== undefined) {
      where.isPaid = isPaid === 'true'
    }
    
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { reference: { contains: search, mode: 'insensitive' } },
        { documentNumber: { contains: search, mode: 'insensitive' } },
        { cari: { 
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } }
          ]
        }}
      ]
    }
    
    // Execute queries
    const [movements, total] = await Promise.all([
      prisma.cariHareket.findMany({
        where,
        include: {
          cari: {
            select: {
              id: true,
              name: true,
              code: true,
              type: true
            }
          }
        },
        orderBy: {
          [sortBy]: sortOrder
        },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.cariHareket.count({ where })
    ])
    
    // Calculate running balance for each movement
    const movementsWithBalance = movements.map((movement, index) => {
      let balance = 0
      for (let i = 0; i <= index; i++) {
        const m = movements[i]
        balance += m.type === 'ALACAK' ? m.amount : -m.amount
      }
      return {
        ...movement,
        balance
      }
    })
    
    // Calculate summary statistics
    const stats = await prisma.cariHareket.aggregate({
      where,
      _sum: {
        amount: true
      },
      _count: {
        id: true
      }
    })
    
    const debitStats = await prisma.cariHareket.aggregate({
      where: { ...where, type: 'BORC' },
      _sum: { amount: true },
      _count: { id: true }
    })
    
    const creditStats = await prisma.cariHareket.aggregate({
      where: { ...where, type: 'ALACAK' },
      _sum: { amount: true },
      _count: { id: true }
    })
    
    const unpaidInvoices = await prisma.cariHareket.count({
      where: {
        ...where,
        documentType: 'invoice',
        isPaid: false
      }
    })
    
    const overdueInvoices = await prisma.cariHareket.count({
      where: {
        ...where,
        documentType: 'invoice',
        isPaid: false,
        dueDate: {
          lt: new Date()
        }
      }
    })
    
    return NextResponse.json({
      success: true,
      data: movementsWithBalance,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      statistics: {
        totalDebit: debitStats._sum.amount || 0,
        totalCredit: creditStats._sum.amount || 0,
        balance: (creditStats._sum.amount || 0) - (debitStats._sum.amount || 0),
        totalCount: stats._count.id,
        debitCount: debitStats._count.id,
        creditCount: creditStats._count.id,
        unpaidCount: unpaidInvoices,
        overdueCount: overdueInvoices
      }
    })
  } catch (error) {
    console.error('Error fetching movements:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch movements' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['cariId', 'type', 'amount', 'date', 'description']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `${field} is required` },
          { status: 400 }
        )
      }
    }
    
    // Validate type
    if (!['BORC', 'ALACAK'].includes(body.type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid movement type' },
        { status: 400 }
      )
    }
    
    // Create movement
    const movement = await prisma.cariHareket.create({
      data: {
        cariId: body.cariId,
        type: body.type,
        amount: parseFloat(body.amount),
        date: new Date(body.date),
        description: body.description,
        reference: body.reference,
        documentType: body.documentType,
        documentNumber: body.documentNumber,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        isPaid: body.isPaid || false,
        paymentMethod: body.paymentMethod,
        category: body.category,
        notes: body.notes
      },
      include: {
        cari: {
          select: {
            id: true,
            name: true,
            code: true,
            type: true
          }
        }
      }
    })
    
    // Update cari balance
    const balanceUpdate = body.type === 'ALACAK' 
      ? { increment: parseFloat(body.amount) }
      : { decrement: parseFloat(body.amount) }
    
    await prisma.cari.update({
      where: { id: body.cariId },
      data: {
        balance: balanceUpdate
      }
    })
    
    return NextResponse.json({
      success: true,
      data: movement
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating movement:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create movement' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json(
        { success: false, error: 'Movement ID is required' },
        { status: 400 }
      )
    }
    
    // Get existing movement to calculate balance difference
    const existingMovement = await prisma.cariHareket.findUnique({
      where: { id: body.id }
    })
    
    if (!existingMovement) {
      return NextResponse.json(
        { success: false, error: 'Movement not found' },
        { status: 404 }
      )
    }
    
    // Update movement
    const updatedMovement = await prisma.cariHareket.update({
      where: { id: body.id },
      data: {
        type: body.type || existingMovement.type,
        amount: body.amount ? parseFloat(body.amount) : existingMovement.amount,
        date: body.date ? new Date(body.date) : existingMovement.date,
        description: body.description || existingMovement.description,
        reference: body.reference !== undefined ? body.reference : existingMovement.reference,
        documentType: body.documentType !== undefined ? body.documentType : existingMovement.documentType,
        documentNumber: body.documentNumber !== undefined ? body.documentNumber : existingMovement.documentNumber,
        dueDate: body.dueDate !== undefined ? (body.dueDate ? new Date(body.dueDate) : null) : existingMovement.dueDate,
        isPaid: body.isPaid !== undefined ? body.isPaid : existingMovement.isPaid,
        paymentMethod: body.paymentMethod !== undefined ? body.paymentMethod : existingMovement.paymentMethod,
        category: body.category !== undefined ? body.category : existingMovement.category,
        notes: body.notes !== undefined ? body.notes : existingMovement.notes
      },
      include: {
        cari: {
          select: {
            id: true,
            name: true,
            code: true,
            type: true
          }
        }
      }
    })
    
    // Update cari balance if amount or type changed
    if (body.amount || body.type) {
      const oldEffect = existingMovement.type === 'ALACAK' 
        ? existingMovement.amount 
        : -existingMovement.amount
      
      const newEffect = updatedMovement.type === 'ALACAK' 
        ? updatedMovement.amount 
        : -updatedMovement.amount
      
      const balanceDiff = newEffect - oldEffect
      
      if (balanceDiff !== 0) {
        await prisma.cari.update({
          where: { id: existingMovement.cariId },
          data: {
            balance: { increment: balanceDiff }
          }
        })
      }
    }
    
    return NextResponse.json({
      success: true,
      data: updatedMovement
    })
  } catch (error) {
    console.error('Error updating movement:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update movement' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Movement ID is required' },
        { status: 400 }
      )
    }
    
    // Get movement to update balance
    const movement = await prisma.cariHareket.findUnique({
      where: { id }
    })
    
    if (!movement) {
      return NextResponse.json(
        { success: false, error: 'Movement not found' },
        { status: 404 }
      )
    }
    
    // Delete movement
    await prisma.cariHareket.delete({
      where: { id }
    })
    
    // Update cari balance
    const balanceUpdate = movement.type === 'ALACAK' 
      ? { decrement: movement.amount }
      : { increment: movement.amount }
    
    await prisma.cari.update({
      where: { id: movement.cariId },
      data: {
        balance: balanceUpdate
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Movement deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting movement:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete movement' },
      { status: 500 }
    )
  }
}
