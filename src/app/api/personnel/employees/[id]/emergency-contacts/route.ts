import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const createEmergencyContactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  relationship: z.enum(['SPOUSE', 'PARENT', 'SIBLING', 'CHILD', 'FRIEND', 'COLLEAGUE', 'NEIGHBOR', 'OTHER']),
  phone: z.string().min(1),
  mobile: z.string().optional(),
  email: z.string().email().optional(),
  address: z.string().optional(),
  priority: z.enum(['PRIMARY', 'SECONDARY', 'TERTIARY']).default('PRIMARY'),
  isActive: z.boolean().default(true),
});

const updateEmergencyContactSchema = createEmergencyContactSchema.partial();

// GET - List Employee Emergency Contacts
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(request.url);
    const priority = searchParams.get('priority');
    const activeOnly = searchParams.get('activeOnly') === 'true';

    // Validate employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { id: true, firstName: true, lastName: true, fullName: true }
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        error: 'Employee not found',
      }, { status: 404 });
    }

    // Build filter
    const where: any = { employeeId };
    if (priority) {
      where.priority = priority;
    }
    if (activeOnly) {
      where.isActive = true;
    }

    const contacts = await prisma.employeeEmergencyContact.findMany({
      where,
      orderBy: [
        { priority: 'asc' },
        { firstName: 'asc' },
        { lastName: 'asc' }
      ],
    });

    // Group contacts by priority
    const contactsByPriority = contacts.reduce((acc: any, contact) => {
      if (!acc[contact.priority]) {
        acc[contact.priority] = [];
      }
      acc[contact.priority].push(contact);
      return acc;
    }, {});

    // Calculate statistics
    const stats = {
      total: contacts.length,
      active: contacts.filter(c => c.isActive).length,
      inactive: contacts.filter(c => !c.isActive).length,
      byPriority: {
        PRIMARY: contacts.filter(c => c.priority === 'PRIMARY').length,
        SECONDARY: contacts.filter(c => c.priority === 'SECONDARY').length,
        TERTIARY: contacts.filter(c => c.priority === 'TERTIARY').length,
      },
      byRelationship: {
        SPOUSE: contacts.filter(c => c.relationship === 'SPOUSE').length,
        PARENT: contacts.filter(c => c.relationship === 'PARENT').length,
        SIBLING: contacts.filter(c => c.relationship === 'SIBLING').length,
        CHILD: contacts.filter(c => c.relationship === 'CHILD').length,
        FRIEND: contacts.filter(c => c.relationship === 'FRIEND').length,
        COLLEAGUE: contacts.filter(c => c.relationship === 'COLLEAGUE').length,
        NEIGHBOR: contacts.filter(c => c.relationship === 'NEIGHBOR').length,
        OTHER: contacts.filter(c => c.relationship === 'OTHER').length,
      },
      withEmail: contacts.filter(c => c.email).length,
      withMobile: contacts.filter(c => c.mobile).length,
      withAddress: contacts.filter(c => c.address).length,
    };

    return NextResponse.json({
      success: true,
      data: {
        employee,
        contacts,
        contactsByPriority,
        stats,
      },
    });

  } catch (error) {
    console.error('GET /api/personnel/employees/[id]/emergency-contacts error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

// POST - Add Emergency Contact
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const body = await request.json();
    const data = createEmergencyContactSchema.parse(body);

    // Validate employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        error: 'Employee not found',
      }, { status: 404 });
    }

    // Check if PRIMARY contact already exists (if this is a PRIMARY contact)
    if (data.priority === 'PRIMARY') {
      const existingPrimary = await prisma.employeeEmergencyContact.findFirst({
        where: {
          employeeId,
          priority: 'PRIMARY',
          isActive: true,
        }
      });

      if (existingPrimary) {
        return NextResponse.json({
          success: false,
          error: 'Employee already has an active primary emergency contact. Please update the existing one or set this as secondary/tertiary.',
        }, { status: 400 });
      }
    }

    const contact = await prisma.employeeEmergencyContact.create({
      data: {
        ...data,
        employeeId,
      },
    });

    return NextResponse.json({
      success: true,
      data: contact,
      message: 'Emergency contact added successfully',
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/personnel/employees/[id]/emergency-contacts error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Validation error',
        details: error.issues,
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

// PUT - Bulk Update Emergency Contacts
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const body = await request.json();
    
    // Expect an array of contacts with id and update data
    const { contacts } = z.object({
      contacts: z.array(z.object({
        id: z.string(),
        data: updateEmergencyContactSchema,
      }))
    }).parse(body);

    // Validate employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        error: 'Employee not found',
      }, { status: 404 });
    }

    // Check for PRIMARY priority conflicts
    const primaryUpdates = contacts.filter(({ data }) => data.priority === 'PRIMARY');
    if (primaryUpdates.length > 1) {
      return NextResponse.json({
        success: false,
        error: 'Cannot set multiple contacts as PRIMARY priority',
      }, { status: 400 });
    }

    // If setting a contact as PRIMARY, check if another active PRIMARY exists
    if (primaryUpdates.length === 1) {
      const existingPrimary = await prisma.employeeEmergencyContact.findFirst({
        where: {
          employeeId,
          priority: 'PRIMARY',
          isActive: true,
          id: { not: primaryUpdates[0].id }, // Exclude the one being updated
        }
      });

      if (existingPrimary) {
        return NextResponse.json({
          success: false,
          error: 'Another active primary emergency contact already exists. Please update it first.',
        }, { status: 400 });
      }
    }

    // Bulk update contacts
    const updatePromises = contacts.map(({ id, data }) =>
      prisma.employeeEmergencyContact.update({
        where: { id, employeeId }, // Ensure contact belongs to this employee
        data,
      })
    );

    const updatedContacts = await Promise.all(updatePromises);

    return NextResponse.json({
      success: true,
      data: updatedContacts,
      message: `${updatedContacts.length} emergency contacts updated successfully`,
    });

  } catch (error) {
    console.error('PUT /api/personnel/employees/[id]/emergency-contacts error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Validation error',
        details: error.issues,
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

// DELETE - Remove Emergency Contact
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get('contactId');
    const contactIds = searchParams.get('contactIds'); // For bulk delete

    if (!contactId && !contactIds) {
      return NextResponse.json({
        success: false,
        error: 'contactId or contactIds parameter is required',
      }, { status: 400 });
    }

    // Validate employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        error: 'Employee not found',
      }, { status: 404 });
    }

    if (contactIds) {
      // Bulk delete
      const idsArray = contactIds.split(',');
      
      // Check if any of the contacts to be deleted are PRIMARY and active
      const primaryContacts = await prisma.employeeEmergencyContact.findMany({
        where: {
          id: { in: idsArray },
          employeeId,
          priority: 'PRIMARY',
          isActive: true,
        }
      });

      if (primaryContacts.length > 0) {
        // Get remaining contacts count
        const remainingContacts = await prisma.employeeEmergencyContact.count({
          where: {
            employeeId,
            id: { notIn: idsArray },
            isActive: true,
          }
        });

        if (remainingContacts === 0) {
          return NextResponse.json({
            success: false,
            error: 'Cannot delete the last active emergency contact. Employee must have at least one active emergency contact.',
          }, { status: 400 });
        }
      }

      const deleteResult = await prisma.employeeEmergencyContact.deleteMany({
        where: {
          id: { in: idsArray },
          employeeId, // Ensure contacts belong to this employee
        }
      });

      return NextResponse.json({
        success: true,
        message: `${deleteResult.count} emergency contacts deleted successfully`,
      });
    } else {
      // Single delete
      // Check if this is the last active contact
      const contactToDelete = await prisma.employeeEmergencyContact.findUnique({
        where: { id: contactId!, employeeId }
      });

      if (!contactToDelete) {
        return NextResponse.json({
          success: false,
          error: 'Emergency contact not found',
        }, { status: 404 });
      }

      if (contactToDelete.isActive) {
        const otherActiveContacts = await prisma.employeeEmergencyContact.count({
          where: {
            employeeId,
            id: { not: contactId! },
            isActive: true,
          }
        });

        if (otherActiveContacts === 0) {
          return NextResponse.json({
            success: false,
            error: 'Cannot delete the last active emergency contact. Employee must have at least one active emergency contact.',
          }, { status: 400 });
        }
      }

      const deletedContact = await prisma.employeeEmergencyContact.delete({
        where: {
          id: contactId!,
          employeeId, // Ensure contact belongs to this employee
        }
      });

      return NextResponse.json({
        success: true,
        data: deletedContact,
        message: 'Emergency contact deleted successfully',
      });
    }

  } catch (error) {
    console.error('DELETE /api/personnel/employees/[id]/emergency-contacts error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}