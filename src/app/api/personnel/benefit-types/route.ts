import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/benefit-types
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const category = url.searchParams.get('category');
    const isActive = url.searchParams.get('isActive');
    const skip = (page - 1) * limit;

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1
    if (category) { conditions.push(`bt.category = $${idx}`); values.push(category.toUpperCase()); idx++ }
    if (isActive !== null && isActive !== undefined) { conditions.push(`bt."isActive" = $${idx}`); values.push(isActive === 'true'); idx++ }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await client.query(`SELECT COUNT(*) as count FROM benefit_types bt ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const query = `
      SELECT bt.*, (SELECT COUNT(*) FROM employee_benefits WHERE "benefitTypeId" = bt.id) as "assignedEmployees"
      FROM benefit_types bt ${whereClause} ORDER BY bt.name ASC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(limit, skip)
    const result = await client.query(query, values)

    const transformedBenefitTypes = result.rows.map(bt => ({
      id: bt.id, code: bt.code, name: bt.name, description: bt.description,
      category: bt.category?.toLowerCase(), isMonetary: bt.isMonetary, taxable: bt.taxable,
      currency: bt.currency, minimumTenure: bt.minimumTenure,
      eligiblePositions: bt.eligiblePositions ? JSON.parse(bt.eligiblePositions) : [],
      eligibleDepartments: bt.eligibleDepartments ? JSON.parse(bt.eligibleDepartments) : [],
      isActive: bt.isActive, assignedEmployees: parseInt(bt.assignedEmployees),
      createdAt: bt.createdAt, updatedAt: bt.updatedAt
    }))

    const stats = {
      totalTypes: total,
      byCategory: result.rows.reduce((acc: any, bt: any) => { const c = bt.category?.toLowerCase(); acc[c] = (acc[c] || 0) + 1; return acc }, {}),
      monetaryTypes: result.rows.filter((bt: any) => bt.isMonetary).length,
      activeTypes: result.rows.filter((bt: any) => bt.isActive).length
    }

    await client.end()
    return NextResponse.json({ success: true, data: transformedBenefitTypes, stats, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Error fetching benefit types:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Yan hak türleri alınamadı' }, { status: 500 });
  }
}

// POST /api/personnel/benefit-types
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { code, name, description, category, isMonetary = false, taxable = false, currency = "TRY", minimumTenure, eligiblePositions = [], eligibleDepartments = [] } = body;

    if (!code || !name || !category) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Kod, ad ve kategori gerekli' }, { status: 400 });
    }

    const existing = await client.query('SELECT id FROM benefit_types WHERE code = $1', [code])
    if (existing.rows.length > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Bu kod zaten kullanılıyor' }, { status: 409 });
    }

    const result = await client.query(`
      INSERT INTO benefit_types (code, name, description, category, "isMonetary", taxable, currency, "minimumTenure", "eligiblePositions", "eligibleDepartments", "isActive", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,NOW(),NOW()) RETURNING *
    `, [code, name, description, category.toUpperCase(), Boolean(isMonetary), Boolean(taxable), isMonetary ? currency : null, minimumTenure ? parseInt(minimumTenure) : null, eligiblePositions.length > 0 ? JSON.stringify(eligiblePositions) : null, eligibleDepartments.length > 0 ? JSON.stringify(eligibleDepartments) : null])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Yan hak türü başarıyla oluşturuldu' });
  } catch (error) {
    console.error('Error creating benefit type:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Yan hak türü oluşturulamadı' }, { status: 500 });
  }
}

// PUT /api/personnel/benefit-types
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { id, name, description, isActive, minimumTenure, eligiblePositions, eligibleDepartments } = body;

    if (!id) { await client.end(); return NextResponse.json({ success: false, error: 'Yan hak türü ID gerekli' }, { status: 400 }); }

    const existing = await client.query('SELECT * FROM benefit_types WHERE id = $1', [id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Yan hak türü bulunamadı' }, { status: 404 }); }
    const ex = existing.rows[0]

    const result = await client.query(`
      UPDATE benefit_types SET name = $1, description = $2, "isActive" = $3, "minimumTenure" = $4, "eligiblePositions" = $5, "eligibleDepartments" = $6, "updatedAt" = NOW() WHERE id = $7 RETURNING *
    `, [name || ex.name, description !== undefined ? description : ex.description, isActive !== undefined ? Boolean(isActive) : ex.isActive, minimumTenure !== undefined ? (minimumTenure ? parseInt(minimumTenure) : null) : ex.minimumTenure, eligiblePositions !== undefined ? (eligiblePositions?.length > 0 ? JSON.stringify(eligiblePositions) : null) : ex.eligiblePositions, eligibleDepartments !== undefined ? (eligibleDepartments?.length > 0 ? JSON.stringify(eligibleDepartments) : null) : ex.eligibleDepartments, id])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Yan hak türü güncellendi' });
  } catch (error) {
    console.error('Error updating benefit type:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Yan hak türü güncellenemedi' }, { status: 500 });
  }
}
