import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/laboratory - Tüm laboratuvar sonuçlarını getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const status = searchParams.get('status');
    const productId = searchParams.get('productId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = {};
    if (status) where.status = status;
    if (productId) where.productId = productId;

    const [labResults, total] = await Promise.all([
      prisma.labResult.findMany({
        where,
        include: {
          product: {
            select: { code: true, name: true }
          },
          production: {
            select: { code: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.labResult.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: labResults,
      pagination: {
        total,
        limit,
        offset,
        hasMore: total > offset + limit
      }
    });
  } catch (error) {
    console.error('Laboratory API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonuçları alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/laboratory - Yeni laboratuvar sonucu oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      code, 
      productId, 
      productionId,
      testDate,
      result,
      status = 'PENDING',
      testedBy,
      notes 
    } = body;

    // Kod kontrolü
    if (code) {
      const existingResult = await prisma.labResult.findUnique({
        where: { code }
      });
      if (existingResult) {
        return NextResponse.json(
          { success: false, error: 'Bu kod zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const labResult = await prisma.labResult.create({
      data: {
        code: code || `LAB-${Date.now()}`,
        productId,
        productionId,
        testDate: new Date(testDate),
        result,
        status: status as any,
        testedBy,
        notes
      },
      include: {
        product: {
          select: { code: true, name: true }
        },
        production: {
          select: { code: true }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: labResult,
      message: 'Laboratuvar sonucu başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Laboratory Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}