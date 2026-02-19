import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string; documentId: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId, documentId } = await params;
    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, message: 'Çalışan bulunamadı' }, { status: 404 }); }

    const doc = await client.query('SELECT * FROM employee_documents WHERE id = $1 AND "employeeId" = $2', [documentId, employeeId])
    if (doc.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, message: 'Belge bulunamadı' }, { status: 404 }); }

    const filePath = join(process.cwd(), doc.rows[0].filePath);
    if (existsSync(filePath)) { try { await unlink(filePath); } catch (e) { console.error('Error deleting physical file:', e); } }

    await client.query('DELETE FROM employee_documents WHERE id = $1', [documentId])
    await client.end()
    return NextResponse.json({ success: true, message: 'Belge başarıyla silindi' });
  } catch (error) {
    console.error('Error deleting document:', error);
    await client.end()
    return NextResponse.json({ success: false, message: 'Belge silinirken hata oluştu' }, { status: 500 });
  }
}
