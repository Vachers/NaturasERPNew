import { NextRequest, NextResponse } from 'next/server'

// Catch-all route for unmigrated API endpoints
// Returns empty data until we migrate them from Prisma to direct PostgreSQL

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  return NextResponse.json({
    success: true,
    data: [],
    message: `${pathname} endpoint is being migrated to direct PostgreSQL. Please check back later.`,
    timestamp: new Date().toISOString()
  })
}

export async function POST(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  return NextResponse.json({
    success: false,
    error: `${pathname} endpoint is being migrated to direct PostgreSQL. POST operations are temporarily disabled.`,
    timestamp: new Date().toISOString()
  }, { status: 503 })
}

export async function PUT(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  return NextResponse.json({
    success: false,
    error: `${pathname} endpoint is being migrated to direct PostgreSQL. PUT operations are temporarily disabled.`,
    timestamp: new Date().toISOString()
  }, { status: 503 })
}

export async function DELETE(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  return NextResponse.json({
    success: false,
    error: `${pathname} endpoint is being migrated to direct PostgreSQL. DELETE operations are temporarily disabled.`,
    timestamp: new Date().toISOString()
  }, { status: 503 })
}
