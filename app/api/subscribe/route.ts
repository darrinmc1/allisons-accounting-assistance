import { NextResponse } from "next/server"
import { Resend } from "resend"
import { sendWelcome } from "@/lib/email"
import { liftSuppressionOnSignup } from "@/lib/email/suppression"

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 },
      )
    }

    // A fresh form submit is fresh consent: lift any earlier unsubscribe so
    // the welcome and later emails can send again. Nothing else lifts it.
    await liftSuppressionOnSignup(email)
    // If Resend is configured, send a welcome / confirmation email
    if (resend) {
      await sendWelcome({ email })
    }

    // TODO: Store email in your database (e.g., Supabase, Neon, Vercel KV)
    // await db.insert(subscribers).values({ email, subscribedAt: new Date() })

    return NextResponse.json(
      {
        success: true,
        message: "Subscribed successfully",
      },
      { status: 200 },
    )
  } catch (err) {
    console.error("Subscribe error:", err)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
