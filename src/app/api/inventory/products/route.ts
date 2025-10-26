import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/inventory/products - Ürünleri getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "all";
    const isActive = searchParams.get("isActive") || "all";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") as "asc" | "desc" || "desc";

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (category !== "all") {
      where.category = category;
    }
    
    if (isActive !== "all") {
      where.isActive = isActive === "true";
    }

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          _count: {
            select: {
              stocks: true,
              productions: true,
              shipmentItems: true,
              labResults: true
            }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.product.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Products API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Ürün listesi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/inventory/products - Yeni ürün oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      code,
      name,
      category,
      unit,
      price,
      cost,
      description,
      isActive = true
    } = body;

    // Kod benzersizliği kontrolü
    if (code) {
      const existingProduct = await prisma.product.findUnique({
        where: { code }
      });
      if (existingProduct) {
        return NextResponse.json(
          { success: false, error: 'Bu ürün kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const product = await prisma.product.create({
      data: {
        code: code || `PRD-${Date.now()}`,
        name,
        category,
        unit,
        price: price ? parseFloat(price) : null,
        cost: cost ? parseFloat(cost) : null,
        description,
        isActive
      },
      include: {
        _count: {
          select: {
            stocks: true,
            productions: true,
            shipmentItems: true,
            labResults: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: product,
      message: 'Ürün başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Product Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Ürün oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}