import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createSkillSchema = z.object({ skillName: z.string().min(1), skillCategory: z.enum(['TECHNICAL', 'SOFT_SKILLS', 'MANAGEMENT', 'LANGUAGE', 'CERTIFICATION', 'TOOLS']).default('TECHNICAL'), proficiencyLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT', 'MASTER']).default('BEGINNER'), yearsOfExperience: z.number().min(0).optional().default(0), lastUsed: z.string().transform((str) => new Date(str)).optional(), certificationNumber: z.string().optional(), certificationDate: z.string().transform((str) => new Date(str)).optional(), expiryDate: z.string().transform((str) => new Date(str)).optional(), notes: z.string().optional() });

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const emp = await client.query('SELECT id, "firstName", "lastName", "fullName" FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    let conditions = [`"employeeId" = $1`]; const values: any[] = [employeeId]; let idx = 2
    if (category) { conditions.push(`"skillCategory" = $${idx}`); values.push(category); idx++ }

    const skills = await client.query(`SELECT * FROM employee_skills WHERE ${conditions.join(' AND ')} ORDER BY "skillCategory" ASC, "proficiencyLevel" DESC, "skillName" ASC`, values)

    const skillsByCategory = skills.rows.reduce((acc: any, s: any) => { if (!acc[s.skillCategory]) acc[s.skillCategory] = []; acc[s.skillCategory].push(s); return acc }, {})
    const stats = { total: skills.rows.length, byCategory: { TECHNICAL: skills.rows.filter((s: any) => s.skillCategory === 'TECHNICAL').length, SOFT_SKILLS: skills.rows.filter((s: any) => s.skillCategory === 'SOFT_SKILLS').length, MANAGEMENT: skills.rows.filter((s: any) => s.skillCategory === 'MANAGEMENT').length, LANGUAGE: skills.rows.filter((s: any) => s.skillCategory === 'LANGUAGE').length, CERTIFICATION: skills.rows.filter((s: any) => s.skillCategory === 'CERTIFICATION').length, TOOLS: skills.rows.filter((s: any) => s.skillCategory === 'TOOLS').length }, certifiedSkills: skills.rows.filter((s: any) => s.certificationNumber).length }

    await client.end()
    return NextResponse.json({ success: true, data: { employee: emp.rows[0], skills: skills.rows, skillsByCategory, stats } });
  } catch (error) {
    console.error('GET skills error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const body = await request.json();
    const data = createSkillSchema.parse(body);

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    const existing = await client.query('SELECT id FROM employee_skills WHERE "employeeId" = $1 AND "skillName" = $2', [employeeId, data.skillName])
    if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee already has this skill. Use PUT to update it.' }, { status: 400 }); }

    const result = await client.query(`INSERT INTO employee_skills ("employeeId", "skillName", "skillCategory", "proficiencyLevel", "yearsOfExperience", "lastUsed", "certificationNumber", "certificationDate", "expiryDate", notes, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW()) RETURNING *`, [employeeId, data.skillName, data.skillCategory, data.proficiencyLevel, data.yearsOfExperience, data.lastUsed, data.certificationNumber, data.certificationDate, data.expiryDate, data.notes])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Employee skill added successfully' }, { status: 201 });
  } catch (error) {
    console.error('POST skills error:', error);
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Validation error', details: error.issues }, { status: 400 });
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Bulk Update
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const body = await request.json();
    const { skills } = body;

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    const updated: any[] = []
    for (const { id, data } of skills) {
      const sets: string[] = []; const vals: any[] = []; let pidx = 1;
      if (data.skillName) { sets.push(`"skillName" = $${pidx}`); vals.push(data.skillName); pidx++ }
      if (data.skillCategory) { sets.push(`"skillCategory" = $${pidx}`); vals.push(data.skillCategory); pidx++ }
      if (data.proficiencyLevel) { sets.push(`"proficiencyLevel" = $${pidx}`); vals.push(data.proficiencyLevel); pidx++ }
      if (data.yearsOfExperience !== undefined) { sets.push(`"yearsOfExperience" = $${pidx}`); vals.push(data.yearsOfExperience); pidx++ }
      sets.push(`"updatedAt" = NOW()`)
      vals.push(id, employeeId)
      const result = await client.query(`UPDATE employee_skills SET ${sets.join(', ')} WHERE id = $${pidx} AND "employeeId" = $${pidx + 1} RETURNING *`, vals)
      if (result.rows.length > 0) updated.push(result.rows[0])
    }

    await client.end()
    return NextResponse.json({ success: true, data: updated, message: `${updated.length} skills updated successfully` });
  } catch (error) {
    console.error('PUT skills error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(request.url);
    const skillId = searchParams.get('skillId');
    const skillIds = searchParams.get('skillIds');

    if (!skillId && !skillIds) { await client.end(); return NextResponse.json({ success: false, error: 'skillId or skillIds required' }, { status: 400 }); }

    if (skillIds) {
      const idsArray = skillIds.split(',');
      const result = await client.query(`DELETE FROM employee_skills WHERE id = ANY($1) AND "employeeId" = $2`, [idsArray, employeeId])
      await client.end()
      return NextResponse.json({ success: true, message: `${result.rowCount} skills deleted successfully` });
    } else {
      await client.query('DELETE FROM employee_skills WHERE id = $1 AND "employeeId" = $2', [skillId, employeeId])
      await client.end()
      return NextResponse.json({ success: true, message: 'Employee skill deleted successfully' });
    }
  } catch (error) {
    console.error('DELETE skills error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
