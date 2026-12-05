import type { Metadata } from "next"
import { TtpnRefunds } from "@/components/legal/ttpn-legal"

export const metadata: Metadata = {
  title: "Refunds",
  description: "The Allison's Accounting Assistance 3-day refund. Monthly plans cancel anytime.",
}

export default function Page() {
  return <TtpnRefunds siteName="Allison's Accounting Assistance" siteHost="allisons-one.vercel.app" />
}
