import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const today = new Date()
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '')
    
    // Find existing batch numbers for today
    const existingBatches = await db.automationProduction.findMany({
      where: {
        batchNumber: {
          startsWith: `BATCH-${dateStr}-`
        }
      },
      orderBy: {
        batchNumber: 'desc'
      },
      take: 1
    })
    
    let nextNumber = 1
    if (existingBatches.length > 0) {
      const lastBatch = existingBatches[0].batchNumber
      const lastNumber = parseInt(lastBatch.split('-')[2]) || 0
      nextNumber = lastNumber + 1
    }
    
    const batchNumber = `BATCH-${dateStr}-${nextNumber.toString().padStart(3, '0')}`
    
    return NextResponse.json({ 
      success: true, 
      batchNumber 
    })
  } catch (error) {
    console.error('Error generating batch number:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate batch number' },
      { status: 500 }
    )
  }
}