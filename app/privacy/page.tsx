import type { Metadata } from "next"
import { TtpnPrivacy } from "@/components/legal/ttpn-legal"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Allison's Accounting Assistance collects, why, and how to ask about it.",
}

const PROCESSORS = [
  "Vercel — hosting and request logs",
  "Clerk — sign-in and account records",
  "Supabase — list signups and the shared unsubscribe list",
  "Resend — sending the emails you asked for",
]

export default function Page() {
  return <TtpnPrivacy siteName="Allison's Accounting Assistance" siteHost="allisons-one.vercel.app" processors={PROCESSORS} />
}
