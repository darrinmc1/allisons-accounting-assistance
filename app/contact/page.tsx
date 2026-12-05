import type { Metadata } from "next"
import ContactForm from "./contact-form"

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about Allison's Accounting Assistance? The form goes to a human at TTPN.",
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="border-b bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-700">Contact</p>
          <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl text-slate-900">Get in touch</h1>
          <p className="max-w-2xl text-lg text-slate-600">
            Questions about the guides, templates or a refund? The form goes to a human. Spreadsheets are welcome; shoeboxes of receipts, less so.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-12 md:px-6">
        <ContactForm />
      </div>
    </div>
  )
}
