import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createSchema = z.object({ firstName: z.string().min(1), lastName: z.string().min(1), relationship: z.enum(['SPOUSE', 'PARENT', 'SIBLING', 'CHILD', 'FRIEND', 'COLLEAGUE', 'NEIGHBOR', 'OTHER']), phone: z.string().min(1), mobile: z.string().optional(), email: z.string().email().optional(), address: z.string().optional(), priority: z.enum(['PRIMARY', 'SECONDARY', 'TERTIARY']).default('PRIMARY'), isActive: z.boolean().default(true) });

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const emp = await client.query('SELECT id, "firstName", "lastName", "fullName" FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    const contacts = await client.query('SELECT * FROM employee_emergency_contacts WHERE "employeeId" = $1 ORDER BY priority ASC, "firstName" ASC', [employeeId])
    const stats = { total: contacts.rows.length, active: contacts.rows.filter((c: any) => c.isActive).length, byPriority: { PRIMARY: contacts.rows.filter((c: any) => c.priority === 'PRIMARY').length, SECONDARY: contacts.rows.filter((c: any) => c.priority === 'SECONDARY').length, TERTIARY: contacts.rows.filter((c: any) => c.priority === 'TERTIARY').length } }

    await client.end()
    return NextResponse.json({ success: true, data: { employee: emp.rows[0], contacts: contacts.rows, stats } });
  } catch (error) {
    console.error('GET emergency-contacts error:', error);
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
    const data = createSchema.parse(body);

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    if (data.priority === 'PRIMARY') {
      const existing = await client.query(`SELECT id FROM employee_emergency_contacts WHERE "employeeId" = $1 AND priority = 'PRIMARY' AND "isActive" = true`, [employeeId])
      if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee already has an active primary emergency contact' }, { status: 400 }); }
    }

    const result = await client.query(`INSERT INTO employee_emergency_contacts ("employeeId", "firstName", "lastName", relationship, phone, mobile, email, address, priority, "isActive", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW()) RETURNING *`, [employeeId, data.firstName, data.lastName, data.relationship, data.phone, data.mobile, data.email, data.address, data.priority, data.isActive])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Emergency contact added successfully' }, { status: 201 });
  } catch (error) {
    console.error('POST emergency-contacts error:', error);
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
    const { contacts } = body;

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    const updated: any[] = []
    for (const { id, data } of contacts) {
      const sets: string[] = []; const vals: any[] = []; let pidx = 1;
      if (data.firstName) { sets.push(`"firstName" = $${pidx}`); vals.push(data.firstName); pidx++ }
      if (data.lastName) { sets.push(`"lastName" = $${pidx}`); vals.push(data.lastName); pidx++ }
      if (data.relationship) { sets.push(`relationship = $${pidx}`); vals.push(data.relationship); pidx++ }
      if (data.phone) { sets.push(`phone = $${pidx}`); vals.push(data.phone); pidx++ }
      if (data.mobile !== undefined) { sets.push(`mobile = $${pidx}`); vals.push(data.mobile); pidx++ }
      if (data.priority) { sets.push(`priority = $${pidx}`); vals.push(data.priority); pidx++ }
      if (data.isActive !== undefined) { sets.push(`"isActive" = $${pidx}`); vals.push(data.isActive); pidx++ }
      sets.push(`"updatedAt" = NOW()`)
      vals.push(id, employeeId)
      const result = await client.query(`UPDATE employee_emergency_contacts SET ${sets.join(', ')} WHERE id = $${pidx} AND "employeeId" = $${pidx + 1} RETURNING *`, vals)
      if (result.rows.length > 0) updated.push(result.rows[0])
    }

    await client.end()
    return NextResponse.json({ success: true, data: updated, message: `${updated.length} emergency contacts updated successfully` });
  } catch (error) {
    console.error('PUT emergency-contacts error:', error);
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
    const contactId = searchParams.get('contactId');
    const contactIds = searchParams.get('contactIds');

    if (!contactId && !contactIds) { await client.end(); return NextResponse.json({ success: false, error: 'contactId or contactIds required' }, { status: 400 }); }

    if (contactIds) {
      const idsArray = contactIds.split(',');
      const result = await client.query(`DELETE FROM employee_emergency_contacts WHERE id = ANY($1) AND "employeeId" = $2`, [idsArray, employeeId])
      await client.end()
      return NextResponse.json({ success: true, message: `${result.rowCount} emergency contacts deleted successfully` });
    } else {
      const existing = await client.query('SELECT id FROM employee_emergency_contacts WHERE id = $1 AND "employeeId" = $2', [contactId, employeeId])
      if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Emergency contact not found' }, { status: 404 }); }
      await client.query('DELETE FROM employee_emergency_contacts WHERE id = $1 AND "employeeId" = $2', [contactId, employeeId])
      await client.end()
      return NextResponse.json({ success: true, message: 'Emergency contact deleted successfully' });
    }
  } catch (error) {
    console.error('DELETE emergency-contacts error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
