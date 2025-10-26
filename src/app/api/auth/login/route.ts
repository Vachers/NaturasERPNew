import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

// Login validation schema
const loginSchema = z.object({
  email: z.string().email("Geçerli bir email adresi giriniz"),
  password: z.string().min(1, "Şifre gereklidir"),
  rememberMe: z.boolean().optional()
})

// JWT Secret - production'da environment variable kullanılmalı
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key"

// POST /api/auth/login - User authentication
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input data
    const validatedData = loginSchema.parse(body)
    const { email, password, rememberMe = false } = validatedData

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { 
        email: email.toLowerCase(),
        isActive: true // Only allow active users
      },
      include: {
        employee: {
          select: {
            department: true,
            position: true,
            startDate: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Geçersiz email veya şifre" },
        { status: 401 }
      )
    }

    // Check password (for demo, we'll use simple comparison)
    // In production, use bcrypt.compare(password, user.password)
    let isValidPassword = false
    
    if (user.password) {
      // If user has hashed password, compare with bcrypt
      try {
        isValidPassword = await bcrypt.compare(password, user.password)
      } catch (error) {
        // If bcrypt fails, try direct comparison for demo users
        isValidPassword = password === user.password
      }
    } else {
      // Demo users without hashed passwords
      const demoPasswords: Record<string, string> = {
        "admin@pareto.com": "123456",
        "mudur@pareto.com": "123456", 
        "kullanici@pareto.com": "123456",
        "demo@pareto.com": "123456"
      }
      isValidPassword = password === demoPasswords[email.toLowerCase()]
    }

    if (!isValidPassword) {
      // Log failed login attempt
      try {
        await prisma.loginAttempt.create({
          data: {
            email: email.toLowerCase(),
            success: false,
            ipAddress: request.headers.get("x-forwarded-for") || "unknown",
            userAgent: request.headers.get("user-agent") || "unknown"
          }
        })
      } catch (logError) {
        console.warn("Failed to log login attempt:", logError)
      }

      return NextResponse.json(
        { success: false, error: "Geçersiz email veya şifre" },
        { status: 401 }
      )
    }

    // Generate JWT token
    const tokenExpiry = rememberMe ? "30d" : "1d"
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: tokenExpiry }
    )

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { 
        lastLoginAt: new Date(),
        updatedAt: new Date()
      }
    })

    // Log successful login attempt
    try {
      await prisma.loginAttempt.create({
        data: {
          email: email.toLowerCase(),
          userId: user.id,
          success: true,
          ipAddress: request.headers.get("x-forwarded-for") || "unknown",
          userAgent: request.headers.get("user-agent") || "unknown"
        }
      })
    } catch (logError) {
      console.warn("Failed to log successful login:", logError)
    }

    // Prepare user data (exclude sensitive info)
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      employee: user.employee ? {
        department: user.employee.department,
        position: user.employee.position,
        startDate: user.employee.startDate
      } : null
    }

    // Set HTTP-only cookie for security
    const response = NextResponse.json({
      success: true,
      message: "Giriş başarılı",
      data: {
        user: userData,
        token, // In production, don't send token in response body
        expiresIn: tokenExpiry
      }
    })

    // Set secure cookie
    response.cookies.set("pareto-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60 // 30 days or 1 day
    })

    return response

  } catch (error) {
    console.error("Login error:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Geçersiz veri",
          details: error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message
          }))
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        error: "Giriş işlemi başarısız",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// GET /api/auth/login - Get current user from token
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("pareto-token")?.value ||
                 request.headers.get("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token bulunamadı" },
        { status: 401 }
      )
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as any

    // Get current user data
    const user = await prisma.user.findUnique({
      where: { 
        id: decoded.userId,
        isActive: true
      },
      include: {
        employee: {
          select: {
            department: true,
            position: true,
            startDate: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Kullanıcı bulunamadı" },
        { status: 404 }
      )
    }

    // Prepare user data
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      employee: user.employee ? {
        department: user.employee.department,
        position: user.employee.position,
        startDate: user.employee.startDate
      } : null
    }

    return NextResponse.json({
      success: true,
      data: userData
    })

  } catch (error) {
    console.error("Token verification error:", error)
    
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json(
        { success: false, error: "Geçersiz token" },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        error: "Token doğrulama başarısız",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}