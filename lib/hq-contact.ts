// Contact-form relay. The HQ endpoint emails the owner inbox with Reply-To set
// to the visitor. The recipient is fixed on the HQ side, so this cannot send
// mail anywhere else. The site name is folded into the name and message so the
// inbox shows which property it came from.

const HQ_CONTACT_URL =
  process.env.HQ_CONTACT_URL || "https://hq.peelboss.com/api/send-email"

const SITE = "allisons"

export function contactPayload(name: string, email: string, message: string) {
  return {
    name: `${name.trim()} (${SITE})`,
    email: email.trim(),
    message: `[${SITE} contact form]\n${message.trim()}`,
  }
}

export async function sendContactToHq(input: {
  name: string
  email: string
  message: string
}): Promise<boolean> {
  try {
    const res = await fetch(HQ_CONTACT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contactPayload(input.name, input.email, input.message)),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    })
    if (!res.ok) {
      console.error("[hq-contact] send failed", res.status)
      return false
    }
    return true
  } catch (err) {
    console.error("[hq-contact] request failed", err)
    return false
  }
}
