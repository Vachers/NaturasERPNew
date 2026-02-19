import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string; documentId: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId, documentId } = await params;
    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, message: 'Çalışan bulunamadı' }, { status: 404 }); }

    const doc = await client.query('SELECT * FROM employee_documents WHERE id = $1 AND "employeeId" = $2', [documentId, employeeId])
    if (doc.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, message: 'Belge bulunamadı' }, { status: 404 }); }

    const document = doc.rows[0]
    const filePath = join(process.cwd(), document.filePath);
    if (!existsSync(filePath)) { await client.end(); return NextResponse.json({ success: false, message: 'Dosya bulunamadı' }, { status: 404 }); }

    const fileBuffer = await readFile(filePath);
    await client.query('UPDATE employee_documents SET "downloadCount" = COALESCE("downloadCount", 0) + 1, "lastDownloaded" = NOW() WHERE id = $1', [documentId])

    await client.end()
    const response = new NextResponse(fileBuffer);
    response.headers.set('Content-Type', document.mimeType || 'application/octet-stream');
    response.headers.set('Content-Disposition', `attachment; filename="${document.originalFileName}"`);
    response.headers.set('Content-Length', document.fileSize.toString());
    return response;
  } catch (error) {
    console.error('Error downloading document:', error);
    await client.end()
    return NextResponse.json({ success: false, message: 'Dosya indirilemedi' }, { status: 500 });
  }
}
