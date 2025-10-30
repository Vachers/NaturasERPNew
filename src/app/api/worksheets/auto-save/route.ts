import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/worksheets/auto-save - Auto-save işlemi
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { worksheetId, changes, timestamp, userId = 'current-user' } = body;

    if (!worksheetId || !changes || !Array.isArray(changes)) {
      return NextResponse.json(
        { success: false, error: 'worksheetId ve changes gereklidir' },
        { status: 400 }
      );
    }

    // Check if worksheet exists
    const worksheet = await prisma.worksheet.findUnique({
      where: { id: worksheetId }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Update worksheet's lastModified timestamp
    const updatedWorksheet = await prisma.worksheet.update({
      where: { id: worksheetId },
      data: {
        updatedAt: new Date(timestamp)
      }
    });

    // Create audit log for auto-save
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: worksheetId,
        action: 'UPDATE_WORKSHEET',
        entity: 'WORKSHEET',
        entityId: worksheetId,
        userId: userId,
        userName: 'Auto-save System',
        newValues: JSON.stringify({
          changeCount: changes.length,
          changes: changes.slice(0, 10), // Store only first 10 changes for performance
          timestamp: timestamp
        })
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        worksheetId: worksheetId,
        timestamp: timestamp,
        changeCount: changes.length,
        lastModified: updatedWorksheet.updatedAt
      },
      message: 'Auto-save başarılı'
    });

  } catch (error) {
    console.error('Auto-save error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Auto-save sırasında hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// GET /api/worksheets/auto-save/status - Auto-save durumunu kontrol et
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const worksheetId = searchParams.get('worksheetId');
    const userId = searchParams.get('userId') || 'current-user';

    if (!worksheetId) {
      return NextResponse.json(
        { success: false, error: 'worksheetId gereklidir' },
        { status: 400 }
      );
    }

    // Get worksheet info
    const worksheet = await prisma.worksheet.findUnique({
      where: { id: worksheetId },
      select: {
        id: true,
        updatedAt: true,
        lastAccessedAt: true,
        status: true
      }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Get recent auto-save activity
    const recentActivity = await prisma.worksheetAudit.findMany({
      where: {
        worksheetId: worksheetId,
        action: 'UPDATE_WORKSHEET',
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        createdAt: true,
        userId: true,
        newValues: true
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        worksheet: {
          id: worksheet.id,
          lastModified: worksheet.updatedAt,
          status: worksheet.status
        },
        autoSaveActivity: recentActivity.map(activity => ({
          timestamp: activity.createdAt,
          userId: activity.userId,
          changeCount: JSON.parse(activity.newValues || '{}').changeCount || 0
        })),
        stats: {
          totalAutoSaves: recentActivity.length,
          lastAutoSave: recentActivity[0]?.createdAt || null
        }
      }
    });

  } catch (error) {
    console.error('Auto-save status error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Auto-save durumu alınırken hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}