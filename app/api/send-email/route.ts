import { NextResponse } from "next/server"
import { Resend } from "resend"
import {
  assertCanEmail,
  brandedFrom,
  cleanEmail,
  emailFooter,
  listUnsubscribeHeaders,
  siteOrigin,
} from "@/lib/email/unsubscribe"

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

export async function POST(request: Request) {
  try {
    if (!resend) {
      return NextResponse.json(
        { error: "Email service not configured" },
        { status: 503 },
      )
    }

    const body = await request.json()
    const { to, subject, html } = body

    if (!to || !subject || !html) {
      return NextResponse.json(
        { error: "Missing required fields: to, subject, html" },
        { status: 400 },
      )
    }

    const email = cleanEmail(to)
    if (!email) {
      return NextResponse.json({ error: "A valid email address is required" }, { status: 400 })
    }
    if (!(await assertCanEmail(email, "marketing"))) {
      return NextResponse.json({ error: "That address cannot be emailed just now." }, { status: 403 })
    }
    const origin = siteOrigin()
    const footer = emailFooter(origin, email)
    const { data, error } = await resend.emails.send({
      from: brandedFrom(),
      to: email,
      subject,
      html: `${html}${footer.html}`,
      headers: listUnsubscribeHeaders(origin, email),
    })

    if (error) {
      console.error("Resend email error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: data?.id }, { status: 200 })
  } catch (err) {
    console.error("Send email error:", err)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
