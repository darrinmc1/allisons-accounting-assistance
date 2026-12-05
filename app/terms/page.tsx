import type { Metadata } from "next"
import { TtpnTerms } from "@/components/legal/ttpn-legal"

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using Allison's Accounting Assistance. Sold and operated by TTPN PTY LTD, Queensland law.",
}

export default function Page() {
  return <TtpnTerms siteName="Allison's Accounting Assistance" siteHost="allisons-one.vercel.app" adviceNote="The guides, templates and tools are general education for small businesses. They are not personal tax advice, a BAS or tax-agent service, or legal advice." />
}
