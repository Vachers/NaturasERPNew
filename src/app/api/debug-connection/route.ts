import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

// 🔍 COMPREHENSIVE DATABASE CONNECTION DIAGNOSTIC
export async function GET(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    console.log('🔍 Starting comprehensive connection diagnostic...')
    
    // Test original connection string
    const originalUrl = process.env.DATABASE_URL
    console.log('Original URL:', originalUrl ? originalUrl.substring(0, 50) + '...' : 'NOT SET')
    
    // Test different connection string variations
    const connectionTests: Array<{
      name: string;
      url: string;
      description: string;
    }> = []
    
    if (originalUrl) {
      // Test 1: Original connection string
      connectionTests.push({
        name: 'Original URL',
        url: originalUrl,
        description: 'User provided connection string'
      })
      
      // Test 2: Remove channel_binding parameter
      const withoutChannelBinding = originalUrl.replace('&channel_binding=require', '').replace('channel_binding=require&', '').replace('?channel_binding=require', '?')
      connectionTests.push({
        name: 'Without channel_binding',
        url: withoutChannelBinding,
        description: 'Removed problematic channel_binding parameter'
      })
      
      // Test 3: Minimal SSL
      const baseUrl = originalUrl.split('?')[0]
      const minimalSsl = baseUrl + '?sslmode=require'
      connectionTests.push({
        name: 'Minimal SSL',
        url: minimalSsl,
        description: 'Only sslmode=require parameter'
      })
      
      // Test 4: No SSL parameters
      connectionTests.push({
        name: 'No SSL params',
        url: baseUrl,
        description: 'Let Neon handle SSL defaults'
      })
      
      // Test 5: Direct connection (remove -pooler)
      if (originalUrl.includes('-pooler.')) {
        const directUrl = originalUrl.replace('-pooler.', '.')
        connectionTests.push({
          name: 'Direct connection',
          url: directUrl,
          description: 'Direct connection instead of pooled'
        })
      }
    }
    
    const results: Array<{
      name: string;
      description: string;
      status: 'SUCCESS' | 'FAILED';
      details?: string;
      queryResult?: unknown;
      error?: string;
      code?: string;
    }> = []
    
    for (const test of connectionTests) {
      console.log(`🧪 Testing: ${test.name}`)
      
      try {
        const testClient = new PrismaClient({
          datasources: {
            db: {
              url: test.url
            }
          },
          log: ['error']
        })
        
        // Test connection
        await testClient.$connect()
        console.log(`✅ ${test.name} - Connect successful`)
        
        // Test query
        const queryResult = await testClient.$queryRaw`SELECT 1 as test`
        console.log(`✅ ${test.name} - Query successful`)
        
        await testClient.$disconnect()
        
        results.push({
          name: test.name,
          description: test.description,
          status: 'SUCCESS',
          details: 'Connection and query successful',
          queryResult
        })
        
      } catch (error: any) {
        console.error(`❌ ${test.name} failed:`, error.message)
        results.push({
          name: test.name,
          description: test.description,
          status: 'FAILED',
          error: error.message,
          code: error.code || 'UNKNOWN'
        })
      }
    }
    
    const response = {
      success: true,
      message: 'Connection diagnostic completed',
      environment: {
        NODE_ENV: process.env.NODE_ENV,
        VERCEL: !!process.env.VERCEL,
        HAS_DATABASE_URL: !!originalUrl
      },
      tests: results,
      recommendations: [] as string[],
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    }
    
    // Add recommendations based on results
    const successfulTests = results.filter(r => r.status === 'SUCCESS')
    if (successfulTests.length > 0) {
      response.recommendations.push(`✅ Working connection found: ${successfulTests[0].name}`)
      response.recommendations.push(`🔧 Update your DATABASE_URL to: ${connectionTests.find(t => t.name === successfulTests[0].name)?.url}`)
    } else {
      response.recommendations.push('❌ All connection attempts failed')
      response.recommendations.push('🔍 Check Neon PostgreSQL dashboard for connection issues')
      response.recommendations.push('🔑 Verify credentials are correct')
    }
    
    return NextResponse.json(response)
    
  } catch (error) {
    console.error('❌ Connection diagnostic failed:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Connection diagnostic failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    }, { status: 500 })
  }
}

// Test specific connection string via POST
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const testUrl = body.connectionString
    
    if (!testUrl) {
      return NextResponse.json({
        success: false,
        error: 'No connectionString provided in request body'
      }, { status: 400 })
    }
    
    console.log('🧪 Testing custom connection string...')
    
    const testClient = new PrismaClient({
      datasources: {
        db: {
          url: testUrl
        }
      },
      log: ['error']
    })
    
    await testClient.$connect()
    const result = await testClient.$queryRaw`SELECT version() as postgresql_version, current_database() as database_name`
    await testClient.$disconnect()
    
    return NextResponse.json({
      success: true,
      message: 'Custom connection string test successful!',
      result,
      connectionString: testUrl.substring(0, 50) + '...',
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Custom connection test failed:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Custom connection test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      code: (error as any)?.code || 'UNKNOWN',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}