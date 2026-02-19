import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { writeFile, mkdir } from 'fs/promises';
import { join, extname } from 'path';
import { existsSync } from 'fs';

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, message: 'Çalışan bulunamadı' }, { status: 404 }); }

    const docs = await client.query('SELECT * FROM employee_documents WHERE "employeeId" = $1 ORDER BY "uploadedAt" DESC', [employeeId])
    await client.end()
    return NextResponse.json({ success: true, data: docs.rows });
  } catch (error) {
    console.error('Error fetching employee documents:', error);
    await client.end()
    return NextResponse.json({ success: false, message: 'Belgeler getirilirken hata oluştu' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id: employeeId } = await params;
    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, message: 'Çalışan bulunamadı' }, { status: 404 }); }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const documentType = formData.get('documentType') as string;
    const isConfidential = formData.get('isConfidential') === 'true';
    const expiryDate = formData.get('expiryDate') as string | null;
    const notes = formData.get('notes') as string | null;

    if (!file || !title || !documentType) { await client.end(); return NextResponse.json({ success: false, message: 'Gerekli alanlar eksik' }, { status: 400 }); }
    if (file.size > 10 * 1024 * 1024) { await client.end(); return NextResponse.json({ success: false, message: 'Dosya boyutu 10MB\'dan büyük olamaz' }, { status: 400 }); }

    const uploadDir = join(process.cwd(), 'uploads', 'documents', employeeId);
    if (!existsSync(uploadDir)) await mkdir(uploadDir, { recursive: true });

    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = join(uploadDir, fileName);
    const relativePath = join('uploads', 'documents', employeeId, fileName);

    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    const result = await client.query(`
      INSERT INTO employee_documents ("employeeId", "documentType", title, "fileName", "originalFileName", "filePath", "fileSize", "mimeType", "isConfidential", "expiryDate", notes, "uploadedBy", "downloadCount", "uploadedAt", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'SYSTEM',0,NOW(),NOW(),NOW()) RETURNING *
    `, [employeeId, documentType, title, fileName, file.name, relativePath, file.size, file.type, isConfidential, expiryDate ? new Date(expiryDate) : null, notes])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Belge başarıyla yüklendi' });
  } catch (error) {
    console.error('Error uploading document:', error);
    await client.end()
    return NextResponse.json({ success: false, message: 'Belge yüklenirken hata oluştu' }, { status: 500 });
  }
}
