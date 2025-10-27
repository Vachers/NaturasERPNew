import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/laboratory/[id] - Tek laboratuvar sonucunu getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const labResult = await prisma.labResult.findUnique({
      where: { id },
      include: {
        product: {
          select: { code: true, name: true, category: true }
        },
        production: {
          select: { code: true, quantity: true, status: true }
        }
      }
    });

    if (!labResult) {
      return NextResponse.json(
        { success: false, error: 'Laboratuvar sonucu bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: labResult
    });
  } catch (error) {
    console.error('Laboratory Get By ID Error:', error);
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/laboratory/[id] - Laboratuvar sonucunu güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { 
      code, 
      productId, 
      productionId,
      testDate,
      result,
      status,
      testedBy,
      notes 
    } = body;

    // Mevcut kaydı kontrol et
    const existingResult = await prisma.labResult.findUnique({
      where: { id }
    });

    if (!existingResult) {
      return NextResponse.json(
        { success: false, error: 'Laboratuvar sonucu bulunamadı' },
        { status: 404 }
      );
    }

    // Kod değiştirilmişse, benzersizliği kontrol et
    if (code && code !== existingResult.code) {
      const codeExists = await prisma.labResult.findUnique({
        where: { code }
      });
      if (codeExists) {
        return NextResponse.json(
          { success: false, error: 'Bu kod zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const updatedResult = await prisma.labResult.update({
      where: { id },
      data: {
        code: code || existingResult.code,
        productId: productId || existingResult.productId,
        productionId: productionId || existingResult.productionId,
        testDate: testDate ? new Date(testDate) : existingResult.testDate,
        result: result || existingResult.result,
        status: status || existingResult.status,
        testedBy: testedBy || existingResult.testedBy,
        notes: notes !== undefined ? notes : existingResult.notes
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
      data: updatedResult,
      message: 'Laboratuvar sonucu başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Laboratory Update Error:', error);
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/laboratory/[id] - Laboratuvar sonucunu sil
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Mevcut kaydı kontrol et
    const existingResult = await prisma.labResult.findUnique({
      where: { id }
    });

    if (!existingResult) {
      return NextResponse.json(
        { success: false, error: 'Laboratuvar sonucu bulunamadı' },
        { status: 404 }
      );
    }

    await prisma.labResult.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Laboratuvar sonucu başarıyla silindi'
    });
  } catch (error) {
    console.error('Laboratory Delete Error:', error);
    return NextResponse.json(
      { success: false, error: 'Laboratuvar sonucu silinirken hata oluştu' },
      { status: 500 }
    );
  }
}