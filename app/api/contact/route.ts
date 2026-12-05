import { NextRequest, NextResponse } from "next/server"
import { sendContactToHq } from "@/lib/hq-contact"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    name?: unknown
    email?: unknown
    message?: unknown
    website?: unknown
  }

  // Honeypot. Pretend it worked so a bot does not retry.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true })
  }

  const name = typeof body.name === "string" ? body.name.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim() : ""
  const message = typeof body.message === "string" ? body.message.trim() : ""

  if (!name || name.length > 120) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 })
  }
  if (!EMAIL.test(email) || email.length > 200) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 })
  }
  if (message.length < 2 || message.length > 5000) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 })
  }

  const sent = await sendContactToHq({ name, email, message })
  if (!sent) {
    return NextResponse.json(
      { error: "We couldn't send that just now. Please try again." },
      { status: 502 },
    )
  }

  return NextResponse.json({ ok: true })
}
