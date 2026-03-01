import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const field = searchParams.get('field')
    
    // Minimum 2 characters required for search
    if (search.length < 2) {
      await client.end()
      return NextResponse.json({
        success: true,
        data: []
      })
    }
    
    const searchPattern = `%${search}%`
    let whereClause = ''
    
    // Determine which field(s) to search
    if (field === 'truck_plate') {
      whereClause = '"truckPlate" ILIKE $1'
    } else if (field === 'trailer_plate') {
      whereClause = '"trailerPlate" ILIKE $1'
    } else if (field === 'driver_full_name') {
      whereClause = '"driverFullName" ILIKE $1'
    } else {
      // Search all fields if no specific field is provided
      whereClause = '("truckPlate" ILIKE $1 OR "trailerPlate" ILIKE $1 OR "driverFullName" ILIKE $1)'
    }
    
    const query = `
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE ${whereClause}
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `
    
    const result = await client.query(query, [searchPattern])
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: result.rows
    })
  } catch (error: any) {
    console.error('Error in vehicle autocomplete:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
