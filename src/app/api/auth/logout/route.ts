import { NextRequest, NextResponse } from "next/server"

// POST /api/auth/logout - User logout
export async function POST(request: NextRequest) {
  try {
    const response = NextResponse.json({
      success: true,
      message: "Çıkış başarılı"
    })

    // Clear the authentication cookie
    response.cookies.set("pareto-token", "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 0, // Expire immediately
      path: "/"
    })

    return response

  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Çıkış işlemi başarısız",
        details: error instanceof Error ? error.message : "Bilinmeyen hata"
      },
      { status: 500 }
    )
  }
}

// GET /api/auth/logout - Alternative logout method  
export async function GET(request: NextRequest) {
  try {
    const response = NextResponse.json({
      success: true,
      message: "Çıkış başarılı"
    })

    // Clear the authentication cookie
    response.cookies.set("pareto-token", "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax", 
      maxAge: 0,
      path: "/"
    })

    return response

  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Çıkış işlemi başarısız"
      },
      { status: 500 }
    )
  }
}