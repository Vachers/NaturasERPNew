import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const createEmployeeSkillSchema = z.object({
  skillName: z.string().min(1),
  skillCategory: z.enum(['TECHNICAL', 'SOFT_SKILLS', 'MANAGEMENT', 'LANGUAGE', 'CERTIFICATION', 'TOOLS']).default('TECHNICAL'),
  proficiencyLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT', 'MASTER']).default('BEGINNER'),
  yearsOfExperience: z.number().min(0).optional().default(0),
  lastUsed: z.string().transform((str) => new Date(str)).optional(),
  certificationNumber: z.string().optional(),
  certificationDate: z.string().transform((str) => new Date(str)).optional(),
  expiryDate: z.string().transform((str) => new Date(str)).optional(),
  notes: z.string().optional(),
});

const updateEmployeeSkillSchema = createEmployeeSkillSchema.partial();

// GET - List Employee Skills
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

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
    if (category) {
      where.skillCategory = category;
    }

    const skills = await prisma.employeeSkill.findMany({
      where,
      orderBy: [
        { skillCategory: 'asc' },
        { proficiencyLevel: 'desc' },
        { skillName: 'asc' }
      ],
    });

    // Group skills by category
    const skillsByCategory = skills.reduce((acc: any, skill) => {
      if (!acc[skill.skillCategory]) {
        acc[skill.skillCategory] = [];
      }
      acc[skill.skillCategory].push(skill);
      return acc;
    }, {});

    // Calculate statistics
    const stats = {
      total: skills.length,
      byCategory: {
        TECHNICAL: skills.filter(s => s.skillCategory === 'TECHNICAL').length,
        SOFT_SKILLS: skills.filter(s => s.skillCategory === 'SOFT_SKILLS').length,
        MANAGEMENT: skills.filter(s => s.skillCategory === 'MANAGEMENT').length,
        LANGUAGE: skills.filter(s => s.skillCategory === 'LANGUAGE').length,
        CERTIFICATION: skills.filter(s => s.skillCategory === 'CERTIFICATION').length,
        TOOLS: skills.filter(s => s.skillCategory === 'TOOLS').length,
      },
      byProficiency: {
        BEGINNER: skills.filter(s => s.proficiencyLevel === 'BEGINNER').length,
        INTERMEDIATE: skills.filter(s => s.proficiencyLevel === 'INTERMEDIATE').length,
        ADVANCED: skills.filter(s => s.proficiencyLevel === 'ADVANCED').length,
        EXPERT: skills.filter(s => s.proficiencyLevel === 'EXPERT').length,
        MASTER: skills.filter(s => s.proficiencyLevel === 'MASTER').length,
      },
      certifiedSkills: skills.filter(s => s.certificationNumber).length,
      expiringSoon: skills.filter(s => {
        if (!s.expiryDate) return false;
        const sixMonthsFromNow = new Date();
        sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
        return s.expiryDate <= sixMonthsFromNow;
      }).length,
    };

    return NextResponse.json({
      success: true,
      data: {
        employee,
        skills,
        skillsByCategory,
        stats,
      },
    });

  } catch (error) {
    console.error('GET /api/personnel/employees/[id]/skills error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

// POST - Add Employee Skill
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const body = await request.json();
    const data = createEmployeeSkillSchema.parse(body);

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

    // Check if skill already exists for this employee
    const existingSkill = await prisma.employeeSkill.findUnique({
      where: {
        employeeId_skillName: {
          employeeId,
          skillName: data.skillName,
        }
      }
    });

    if (existingSkill) {
      return NextResponse.json({
        success: false,
        error: 'Employee already has this skill. Use PUT to update it.',
      }, { status: 400 });
    }

    const skill = await prisma.employeeSkill.create({
      data: {
        ...data,
        employeeId,
      },
    });

    return NextResponse.json({
      success: true,
      data: skill,
      message: 'Employee skill added successfully',
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/personnel/employees/[id]/skills error:', error);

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

// PUT - Bulk Update Employee Skills
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const body = await request.json();
    
    // Expect an array of skills with id and update data
    const { skills } = z.object({
      skills: z.array(z.object({
        id: z.string(),
        data: updateEmployeeSkillSchema,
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

    // Bulk update skills
    const updatePromises = skills.map(({ id, data }) =>
      prisma.employeeSkill.update({
        where: { id, employeeId }, // Ensure skill belongs to this employee
        data,
      })
    );

    const updatedSkills = await Promise.all(updatePromises);

    return NextResponse.json({
      success: true,
      data: updatedSkills,
      message: `${updatedSkills.length} skills updated successfully`,
    });

  } catch (error) {
    console.error('PUT /api/personnel/employees/[id]/skills error:', error);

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

// DELETE - Remove Employee Skill
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(request.url);
    const skillId = searchParams.get('skillId');
    const skillIds = searchParams.get('skillIds'); // For bulk delete

    if (!skillId && !skillIds) {
      return NextResponse.json({
        success: false,
        error: 'skillId or skillIds parameter is required',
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

    if (skillIds) {
      // Bulk delete
      const idsArray = skillIds.split(',');
      const deleteResult = await prisma.employeeSkill.deleteMany({
        where: {
          id: { in: idsArray },
          employeeId, // Ensure skills belong to this employee
        }
      });

      return NextResponse.json({
        success: true,
        message: `${deleteResult.count} skills deleted successfully`,
      });
    } else {
      // Single delete
      const deletedSkill = await prisma.employeeSkill.delete({
        where: {
          id: skillId!,
          employeeId, // Ensure skill belongs to this employee
        }
      });

      return NextResponse.json({
        success: true,
        data: deletedSkill,
        message: 'Employee skill deleted successfully',
      });
    }

  } catch (error) {
    console.error('DELETE /api/personnel/employees/[id]/skills error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}