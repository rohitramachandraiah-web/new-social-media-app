import { NextResponse } from "next/server"

export async function GET() {
  try {
    const hasDatabase = !!process.env.DATABASE_URL

    if (hasDatabase) {
      try {
        const { prisma } = await import("@/lib/prisma")
        await prisma.$connect()
        await prisma.$disconnect()

        return NextResponse.json({
          status: "ok",
          database: true,
          message: "Database connected successfully",
        })
      } catch (dbError) {
        return NextResponse.json({
          status: "ok",
          database: false,
          message: "Database connection failed, using temporary storage",
        })
      }
    }

    return NextResponse.json({
      status: "ok",
      database: false,
      message: "No DATABASE_URL configured, using temporary storage",
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        database: false,
        message: "Health check failed",
      },
      { status: 500 },
    )
  }
}
