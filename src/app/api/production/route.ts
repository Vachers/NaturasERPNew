import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/production - Üretim kayıtlarını getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const status = searchParams.get("status");
    const productId = searchParams.get("productId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search") || "";

    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (productId) {
      where.productId = productId;
    }
    
    if (startDate && endDate) {
      where.plannedDate = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }
    
    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
        { product: { name: { contains: search, mode: 'insensitive' } } }
      ];
    }

    const [productions, totalCount] = await Promise.all([
      prisma.production.findMany({
        where,
        include: {
          product: {
            select: { code: true, name: true, unit: true }
          },
          materials: {
            include: {
              material: {
                select: { code: true, name: true, unit: true }
              }
            }
          },
          labResults: {
            select: { id: true, code: true, status: true, testDate: true }
          },
          _count: {
            select: {
              materials: true,
              labResults: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.production.count({ where })
    ]);

    // Üretim istatistikleri
    const stats = await prisma.production.aggregate({
      where,
      _sum: {
        quantity: true,
        cost: true
      },
      _avg: {
        quantity: true,
        cost: true
      }
    });

    // Durum bazlı sayılar
    const statusCounts = await prisma.production.groupBy({
      by: ['status'],
      where,
      _count: true
    });

    return NextResponse.json({
      success: true,
      data: productions,
      stats: {
        totalRecords: totalCount,
        totalQuantity: stats._sum.quantity || 0,
        averageQuantity: stats._avg.quantity || 0,
        totalCost: stats._sum.cost || 0,
        averageCost: stats._avg.cost || 0,
        statusCounts: statusCounts.reduce((acc, item) => {
          acc[item.status] = item._count;
          return acc;
        }, {} as Record<string, number>)
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Production API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Üretim kayıtları alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/production - Yeni üretim kaydı oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      code,
      productId,
      quantity,
      plannedDate,
      startDate,
      endDate,
      cost,
      notes,
      materials = []
    } = body;

    // Kod benzersizliği kontrolü
    if (code) {
      const existingProduction = await prisma.production.findUnique({
        where: { code }
      });
      if (existingProduction) {
        return NextResponse.json(
          { success: false, error: 'Bu üretim kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    // Ürün kontrolü
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Ürün bulunamadı' },
        { status: 404 }
      );
    }

    // Transaction ile üretim ve malzemeleri oluştur
    const production = await prisma.$transaction(async (tx) => {
      // Üretim kaydını oluştur
      const newProduction = await tx.production.create({
        data: {
          code: code || `PROD-${Date.now()}`,
          productId,
          quantity: parseFloat(quantity),
          plannedDate: new Date(plannedDate),
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
          cost: cost ? parseFloat(cost) : null,
          notes,
          status: 'PLANNED'
        }
      });

      // Malzemeleri ekle
      if (materials.length > 0) {
        await tx.productionMaterial.createMany({
          data: materials.map((material: any) => ({
            productionId: newProduction.id,
            materialId: material.materialId,
            quantity: parseFloat(material.quantity),
            unit: material.unit
          }))
        });
      }

      // Tam veriyi döndür
      return await tx.production.findUnique({
        where: { id: newProduction.id },
        include: {
          product: {
            select: { code: true, name: true, unit: true }
          },
          materials: {
            include: {
              material: {
                select: { code: true, name: true, unit: true }
              }
            }
          }
        }
      });
    });

    return NextResponse.json({
      success: true,
      data: production,
      message: 'Üretim kaydı başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Production Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Üretim kaydı oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}