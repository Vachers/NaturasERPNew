import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/inventory - Stok bilgilerini getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const warehouseId = searchParams.get("warehouseId");
    const productId = searchParams.get("productId");
    const lowStock = searchParams.get("lowStock") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";

    const where: any = {};
    
    if (warehouseId) {
      where.warehouseId = warehouseId;
    }
    
    if (productId) {
      where.productId = productId;
    }
    
    // Düşük stok filtresi
    if (lowStock) {
      where.OR = [
        { AND: [{ minLevel: { not: null } }, { quantity: { lte: prisma.stock.fields.minLevel } }] },
        { quantity: { lte: 10 } } // Genel düşük stok eşiği
      ];
    }
    
    // Ürün adı veya kodu arama
    if (search) {
      where.product = {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } }
        ]
      };
    }

    const [stocks, totalCount] = await Promise.all([
      prisma.stock.findMany({
        where,
        include: {
          product: {
            select: { code: true, name: true, category: true, unit: true, price: true }
          },
          warehouse: {
            select: { code: true, name: true }
          },
          _count: {
            select: { movements: true }
          }
        },
        orderBy: { updatedAt: 'desc' },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.stock.count({ where })
    ]);

    // Stok istatistikleri
    const stats = await prisma.stock.aggregate({
      where,
      _sum: {
        quantity: true
      },
      _avg: {
        quantity: true
      }
    });

    // Düşük stok sayısı
    const lowStockCount = await prisma.stock.count({
      where: {
        ...where,
        OR: [
          { AND: [{ minLevel: { not: null } }, { quantity: { lte: prisma.stock.fields.minLevel } }] },
          { quantity: { lte: 10 } }
        ]
      }
    });

    return NextResponse.json({
      success: true,
      data: stocks,
      stats: {
        totalRecords: totalCount,
        totalQuantity: stats._sum.quantity || 0,
        averageQuantity: stats._avg.quantity || 0,
        lowStockCount
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Inventory API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Stok bilgileri alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/inventory - Manuel stok ayarlaması
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      productId,
      warehouseId,
      quantity,
      minLevel,
      maxLevel,
      location,
      adjustmentReason = 'Manuel stok ayarlama'
    } = body;

    // Ürün ve depo kontrolü
    const [product, warehouse] = await Promise.all([
      prisma.product.findUnique({ where: { id: productId } }),
      prisma.warehouse.findUnique({ where: { id: warehouseId } })
    ]);

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Ürün bulunamadı' },
        { status: 404 }
      );
    }

    if (!warehouse) {
      return NextResponse.json(
        { success: false, error: 'Depo bulunamadı' },
        { status: 404 }
      );
    }

    // Mevcut stok kaydını kontrol et
    const existingStock = await prisma.stock.findUnique({
      where: {
        productId_warehouseId: {
          productId,
          warehouseId
        }
      }
    });

    let stockResult;
    let movementType: 'IN' | 'OUT' | 'ADJUSTMENT' = 'ADJUSTMENT';
    let movementQuantity = parseFloat(quantity);

    if (existingStock) {
      // Mevcut stoku güncelle
      const quantityDifference = parseFloat(quantity) - existingStock.quantity;
      
      stockResult = await prisma.stock.update({
        where: { id: existingStock.id },
        data: {
          quantity: parseFloat(quantity),
          minLevel: minLevel ? parseFloat(minLevel) : existingStock.minLevel,
          maxLevel: maxLevel ? parseFloat(maxLevel) : existingStock.maxLevel,
          location: location || existingStock.location
        },
        include: {
          product: { select: { code: true, name: true, unit: true } },
          warehouse: { select: { code: true, name: true } }
        }
      });

      // Stok hareketi oluştur
      if (quantityDifference !== 0) {
        movementType = quantityDifference > 0 ? 'IN' : 'OUT';
        movementQuantity = Math.abs(quantityDifference);

        await prisma.stockMovement.create({
          data: {
            stockId: existingStock.id,
            type: movementType,
            quantity: movementQuantity,
            description: `${adjustmentReason} - Önceki: ${existingStock.quantity}, Yeni: ${quantity}`,
            reference: 'MANUAL_ADJUSTMENT'
          }
        });
      }
    } else {
      // Yeni stok kaydı oluştur
      stockResult = await prisma.stock.create({
        data: {
          productId,
          warehouseId,
          quantity: parseFloat(quantity),
          minLevel: minLevel ? parseFloat(minLevel) : null,
          maxLevel: maxLevel ? parseFloat(maxLevel) : null,
          unit: product.unit,
          location
        },
        include: {
          product: { select: { code: true, name: true, unit: true } },
          warehouse: { select: { code: true, name: true } }
        }
      });

      // Stok hareketi oluştur
      await prisma.stockMovement.create({
        data: {
          stockId: stockResult.id,
          type: 'IN',
          quantity: parseFloat(quantity),
          description: `İlk stok girişi - ${adjustmentReason}`,
          reference: 'INITIAL_STOCK'
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: stockResult,
      message: 'Stok başarıyla güncellendi'
    }, { status: existingStock ? 200 : 201 });
  } catch (error) {
    console.error('Inventory Update Error:', error);
    return NextResponse.json(
      { success: false, error: 'Stok güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}