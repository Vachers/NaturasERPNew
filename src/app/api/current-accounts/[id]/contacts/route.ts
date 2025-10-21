import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

// Contact validation schema
const createContactSchema = z.object({
  firstName: z.string().min(1, 'Ad zorunludur'),
  lastName: z.string().min(1, 'Soyad zorunludur'),
  title: z.string().optional(),
  department: z.string().optional(),
  role: z.enum(['ANA_KISI', 'MUHASEBE', 'SATIN_ALMA', 'SATIS', 'TEKNIK', 'YONETIM', 'INSAN_KAYNAKLARI', 'OTHER']).default('OTHER'),
  isPrimary: z.boolean().default(false),
  isActive: z.boolean().default(true),
  email: z.string().email('Geçerli e-posta adresi giriniz').optional().or(z.literal('')),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  extension: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('Türkiye'),
  birthday: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  preferredContactMethod: z.enum(['EMAIL', 'TELEFON', 'CEP_TELEFONU', 'POSTA', 'WHATSAPP']).default('EMAIL'),
  allowMarketing: z.boolean().default(false),
  language: z.string().default('tr'),
  createdBy: z.string().default('current-user'),
  createdByName: z.string().default('Current User'),
});

const updateContactSchema = createContactSchema.partial();

// GET /api/current-accounts/[id]/contacts
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;

    // Verify account exists
    const account = await prisma.cariler.findUnique({
      where: { id: accountId }
    });

    if (!account) {
      return NextResponse.json(
        { success: false, error: 'Cari hesap bulunamadı' },
        { status: 404 }
      );
    }

    // Fetch contacts
    const contacts = await prisma.account_contacts.findMany({
      where: { accountId },
      orderBy: [
        { isPrimary: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    // Transform data
    const transformedContacts = contacts.map(contact => ({
      ...contact,
      tags: contact.tags ? JSON.parse(contact.tags) : [],
      birthday: contact.birthday?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: transformedContacts,
      count: contacts.length
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { success: false, error: 'Kişiler getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/current-accounts/[id]/contacts
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const body = await request.json();

    // Validate input
    const validatedData = createContactSchema.parse(body);

    // Verify account exists
    const account = await prisma.cariler.findUnique({
      where: { id: accountId }
    });

    if (!account) {
      return NextResponse.json(
        { success: false, error: 'Cari hesap bulunamadı' },
        { status: 404 }
      );
    }

    // If this is set as primary, remove primary from others
    if (validatedData.isPrimary) {
      await prisma.account_contacts.updateMany({
        where: { 
          accountId,
          isPrimary: true 
        },
        data: { isPrimary: false }
      });
    }

    // Create contact
    const contact = await prisma.account_contacts.create({
      data: {
        accountId,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        title: validatedData.title,
        department: validatedData.department,
        role: validatedData.role,
        isPrimary: validatedData.isPrimary,
        isActive: validatedData.isActive,
        email: validatedData.email || undefined,
        phone: validatedData.phone,
        mobile: validatedData.mobile,
        extension: validatedData.extension,
        address: validatedData.address,
        city: validatedData.city,
        country: validatedData.country,
        birthday: validatedData.birthday ? new Date(validatedData.birthday) : undefined,
        notes: validatedData.notes,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        preferredContactMethod: validatedData.preferredContactMethod,
        allowMarketing: validatedData.allowMarketing,
        language: validatedData.language,
        createdBy: validatedData.createdBy,
        createdByName: validatedData.createdByName,
        contactCount: 0,
      }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'KISI_EKLENDI',
        category: 'KULLANICI_EYLEMI',
        title: 'Yeni Kişi Eklendi',
        description: `${validatedData.firstName} ${validatedData.lastName} kişi listesine eklendi`,
        referenceId: contact.id,
        referenceType: 'CONTACT',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: validatedData.createdBy,
        userName: validatedData.createdByName,
        userRole: 'User',
        metadata: JSON.stringify({
          contactName: `${validatedData.firstName} ${validatedData.lastName}`,
          contactTitle: validatedData.title,
          contactRole: validatedData.role,
        }),
        tags: JSON.stringify(['kişi', 'ekleme']),
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...contact,
        tags: contact.tags ? JSON.parse(contact.tags) : [],
      },
      message: 'Kişi başarıyla eklendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error creating contact:', error);
    return NextResponse.json(
      { success: false, error: 'Kişi eklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/current-accounts/[id]/contacts/[contactId]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const contactId = url.pathname.split('/').pop();
    
    if (!contactId) {
      return NextResponse.json(
        { success: false, error: 'Kişi ID gerekli' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = updateContactSchema.parse(body);

    // Verify contact exists and belongs to account
    const existingContact = await prisma.account_contacts.findFirst({
      where: { 
        id: contactId,
        accountId 
      }
    });

    if (!existingContact) {
      return NextResponse.json(
        { success: false, error: 'Kişi bulunamadı' },
        { status: 404 }
      );
    }

    // If setting as primary, remove primary from others
    if (validatedData.isPrimary && !existingContact.isPrimary) {
      await prisma.account_contacts.updateMany({
        where: { 
          accountId,
          isPrimary: true,
          id: { not: contactId }
        },
        data: { isPrimary: false }
      });
    }

    // Update contact
    const contact = await prisma.account_contacts.update({
      where: { id: contactId },
      data: {
        ...validatedData,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        birthday: validatedData.birthday ? new Date(validatedData.birthday) : undefined,
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...contact,
        tags: contact.tags ? JSON.parse(contact.tags) : [],
      },
      message: 'Kişi başarıyla güncellendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating contact:', error);
    return NextResponse.json(
      { success: false, error: 'Kişi güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/current-accounts/[id]/contacts/[contactId]  
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const contactId = url.pathname.split('/').pop();
    
    if (!contactId) {
      return NextResponse.json(
        { success: false, error: 'Kişi ID gerekli' },
        { status: 400 }
      );
    }

    // Verify contact exists and belongs to account
    const existingContact = await prisma.account_contacts.findFirst({
      where: { 
        id: contactId,
        accountId 
      }
    });

    if (!existingContact) {
      return NextResponse.json(
        { success: false, error: 'Kişi bulunamadı' },
        { status: 404 }
      );
    }

    // Prevent deleting primary contact if it's the only contact
    if (existingContact.isPrimary) {
      const contactCount = await prisma.account_contacts.count({
        where: { accountId }
      });

      if (contactCount === 1) {
        return NextResponse.json(
          { success: false, error: 'Son kişi silinemez' },
          { status: 400 }
        );
      }
    }

    // Delete contact
    await prisma.account_contacts.delete({
      where: { id: contactId }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'KISI_SILINDI',
        category: 'KULLANICI_EYLEMI',
        title: 'Kişi Silindi',
        description: `${existingContact.firstName} ${existingContact.lastName} kişi listesinden silindi`,
        referenceId: contactId,
        referenceType: 'CONTACT',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: 'current-user',
        userName: 'Current User',
        userRole: 'User',
        metadata: JSON.stringify({
          contactName: `${existingContact.firstName} ${existingContact.lastName}`,
          contactTitle: existingContact.title,
          contactRole: existingContact.role,
        }),
        tags: JSON.stringify(['kişi', 'silme']),
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Kişi başarıyla silindi'
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    return NextResponse.json(
      { success: false, error: 'Kişi silinirken hata oluştu' },
      { status: 500 }
    );
  }
}