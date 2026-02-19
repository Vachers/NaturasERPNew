import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    await client.query('SELECT 1');
    await client.end()

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      database: 'connected',
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      },
      system: { platform: process.platform, nodeVersion: process.version, pid: process.pid }
    }, { status: 200 });
  } catch (error) {
    console.error('Health check failed:', error);
    await client.end()
    return NextResponse.json({ status: 'unhealthy', timestamp: new Date().toISOString(), error: 'Database connection failed', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 503 });
  }
}
