import Link from "next/link"
import type { ReactNode } from "react"

/**
 * One TTPN legal template for every Empire site that will sell.
 * Wording follows the Be the Top Banana / Peel terms so every site reads the
 * same: TTPN PTY LTD is the seller and operator, Queensland law, a 3-day refund
 * window, monthly plans cancel anytime, and no lifetime or "forever" deals.
 * No ABN, no street address and no inbox address are published: contact is
 * through the site's contact form.
 */

export const SELLER_NAME = "TTPN PTY LTD"
export const LEGAL_LAST_UPDATED = "6 December 2026"

export interface TtpnLegalProps {
  /** Brand shown to visitors, e.g. "DevOps 101". */
  siteName: string
  /** Host shown in text, e.g. "devops101-six.vercel.app". */
  siteHost: string
  /** Path or URL of the contact form. */
  contactHref?: string
  /** "dark" for sites with a dark page background. */
  theme?: "light" | "dark"
  /** One-sentence note on what the site teaches is not (advice disclaimer). */
  adviceNote?: string
  /** True when nothing is for sale on this site at all. */
  freeOnly?: boolean
  /** Extra sections appended before "Changes" (site-specific notes). */
  extra?: ReactNode
}

export interface TtpnPrivacyProps extends Omit<TtpnLegalProps, "freeOnly" | "adviceNote"> {
  /** What the site collects. Defaults cover email signup, account and logs. */
  collects?: string[]
  /** Service providers that receive data. */
  processors?: string[]
  /** Minimum age line. */
  ageNote?: string
}

function palette(theme: "light" | "dark" = "light") {
  return theme === "dark"
    ? {
        page: "min-h-screen bg-slate-950 text-slate-50",
        band: "border-b border-slate-800",
        eyebrow: "text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3",
        h1: "text-4xl font-bold tracking-tight md:text-5xl mb-4 text-slate-50",
        sub: "text-lg text-slate-400",
        h2: "text-2xl font-bold mb-4 text-slate-50",
        p: "text-slate-300",
        link: "underline underline-offset-2 text-slate-100",
        hr: "my-8 border-slate-800",
      }
    : {
        page: "min-h-screen bg-white",
        band: "border-b bg-slate-50",
        eyebrow: "text-sm font-semibold uppercase tracking-[0.2em] text-slate-600 mb-3",
        h1: "text-4xl font-bold tracking-tight md:text-5xl mb-4 text-slate-900",
        sub: "text-lg text-slate-600",
        h2: "text-2xl font-bold mb-4 text-slate-900",
        p: "text-slate-700",
        link: "underline underline-offset-2 text-blue-700",
        hr: "my-8 border-slate-200",
      }
}

function Shell({ title, theme, children }: { title: string; theme?: "light" | "dark"; children: ReactNode }) {
  const c = palette(theme)
  return (
    <div className={c.page}>
      <div className={c.band}>
        <div className="mx-auto max-w-3xl px-4 md:px-6 py-16">
          <p className={c.eyebrow}>Legal</p>
          <h1 className={c.h1}>{title}</h1>
          <p className={c.sub}>Last updated: {LEGAL_LAST_UPDATED}</p>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-12 space-y-10">{children}</div>
    </div>
  )
}

export function LegalSection({ title, theme, children }: { title: string; theme?: "light" | "dark"; children: ReactNode }) {
  const c = palette(theme)
  return (
    <section>
      <h2 className={c.h2}>{title}</h2>
      <div className={`space-y-3 ${c.p}`}>{children}</div>
    </section>
  )
}

function ContactLink({ href, theme, children }: { href: string; theme?: "light" | "dark"; children: ReactNode }) {
  const c = palette(theme)
  return href.startsWith("/") ? (
    <Link href={href} className={c.link}>{children}</Link>
  ) : (
    <a href={href} className={c.link}>{children}</a>
  )
}

export function TtpnTerms({
  siteName,
  siteHost,
  contactHref = "/contact",
  theme = "light",
  adviceNote = "The lessons and tools are general education, not professional advice for your situation.",
  freeOnly = false,
  extra,
}: TtpnLegalProps) {
  const c = palette(theme)
  return (
    <Shell title="Terms & Conditions" theme={theme}>
      <div className="space-y-2">
        <p className={`text-lg ${c.p}`}>
          These terms cover the {siteName} website at {siteHost} (the &ldquo;Service&rdquo;). The seller and operator is{" "}
          {SELLER_NAME}, an Australian company based in Queensland (&ldquo;we&rdquo;, &ldquo;us&rdquo;). {siteName} is
          the name of the service.
        </p>
        <p className={`text-sm ${c.p}`}>By using the Service you agree to these terms. If you do not agree, do not use it.</p>
      </div>
      <hr className={c.hr} />

      <LegalSection title="1. Accounts" theme={theme}>
        <p>
          Where the Service offers an account, you are responsible for the activity on it and for keeping your
          login to yourself. Tell us through the{" "}
          <ContactLink href={contactHref} theme={theme}>contact form</ContactLink> if you think someone else is using it.
        </p>
        <p>We may close an account that breaks these terms, or that we reasonably believe is being misused.</p>
      </LegalSection>

      <LegalSection title="2. What is free, and what is priced" theme={theme}>
        {freeOnly ? (
          <p>
            Everything on {siteName} is free today. There is no checkout and nothing to buy. If that changes, the price
            will be shown before anyone pays, and these terms will be updated first.
          </p>
        ) : (
          <>
            <p>
              Some lessons and tools are free and are labelled free. Paid plans and packs, when offered, show their
              price in Australian dollars on the pricing page before you pay. Nobody is charged until a price is shown
              and they confirm it. If checkout is not open yet, nothing can be charged.
            </p>
            <p>
              Monthly plans renew each month until you cancel. Packs and downloads are one-off purchases. We do not
              sell lifetime, &ldquo;forever&rdquo; or unlimited deals.
            </p>
          </>
        )}
      </LegalSection>

      <LegalSection title="3. Refunds and cancelling" theme={theme}>
        <p>
          If you are charged and you ask within 3 days of that charge, we refund that charge. Use the{" "}
          <ContactLink href={contactHref} theme={theme}>contact form</ContactLink> and include the email on the account.
          The full note is on the <Link href="/refunds" className={c.link}>refunds page</Link>.
        </p>
        <p>
          You can cancel a monthly plan at any time. Cancelling stops the next renewal, and you keep access until the
          end of the period you paid for.
        </p>
      </LegalSection>

      <LegalSection title="4. Intellectual property" theme={theme}>
        <p>
          Lessons, templates, tools and the site itself belong to {SELLER_NAME} or its licensors. You may use them for
          your own work. You may not resell them, republish them as a course, share paid files publicly, or use them to
          train a model.
        </p>
      </LegalSection>

      <LegalSection title="5. Acceptable use and advice" theme={theme}>
        <p>Do not break into accounts, disrupt the Service, scrape it, or upload anything harmful or unlawful.</p>
        <p>{adviceNote}</p>
      </LegalSection>

      <LegalSection title="6. Liability" theme={theme}>
        <p>
          To the extent the law allows, {SELLER_NAME} is not liable for indirect or consequential loss from your use of
          the Service. Nothing in these terms excludes, restricts or modifies a right or remedy you have under the
          Australian Consumer Law that cannot be excluded.
        </p>
      </LegalSection>

      {extra}

      <LegalSection title="7. Changes" theme={theme}>
        <p>
          We may update these terms. The date at the top is when they last changed. If you keep using the Service
          after a change, the new terms apply. A change never applies to a charge made before it.
        </p>
      </LegalSection>

      <LegalSection title="8. Governing law" theme={theme}>
        <p>
          These terms are governed by the laws of Queensland, Australia. The courts of Queensland have jurisdiction.
        </p>
      </LegalSection>

      <LegalSection title="9. Contact" theme={theme}>
        <ul className="list-disc pl-6 space-y-1">
          <li>Seller and operator: {SELLER_NAME}</li>
          <li>
            Contact: <ContactLink href={contactHref} theme={theme}>contact form</ContactLink>
          </li>
          <li>
            Privacy: <Link href="/privacy" className={c.link}>privacy page</Link>
          </li>
        </ul>
      </LegalSection>
    </Shell>
  )
}

export function TtpnRefunds({
  siteName,
  contactHref = "/contact",
  theme = "light",
  freeOnly = false,
}: Pick<TtpnLegalProps, "siteName" | "siteHost" | "contactHref" | "theme" | "freeOnly">) {
  const c = palette(theme)
  return (
    <Shell title="Refunds" theme={theme}>
      <div className={`space-y-4 ${c.p}`}>
        <p>
          {SELLER_NAME} operates {siteName}.{" "}
          {freeOnly
            ? "Everything here is free today, so there is nothing to refund. If that changes, this is the rule."
            : "When a charge happens, this is the refund rule."}
        </p>
        <p>
          If you are charged and you ask within 3 days of that charge, we refund that charge. Use the{" "}
          <ContactLink href={contactHref} theme={theme}>contact form</ContactLink> and include the email on the account.
        </p>
        <p>
          You can cancel a monthly plan at any time. Cancelling stops the next renewal, and you keep access until the
          end of the period you paid for.
        </p>
        <p>
          Packs and downloads are one-off purchases. They are not lifetime access. The same 3-day refund applies to
          that charge.
        </p>
        <p>
          Nothing here takes away a right you have under the Australian Consumer Law, including a refund or repair for a
          major problem. These terms are governed by the laws of Queensland, Australia.
        </p>
        <p>
          The full terms are on the <Link href="/terms" className={c.link}>terms page</Link>. Privacy is on the{" "}
          <Link href="/privacy" className={c.link}>privacy page</Link>.
        </p>
      </div>
    </Shell>
  )
}

const DEFAULT_COLLECTS = [
  "Your email, and your name if you give it, when you join the list, create an account or use the contact form",
  "Account details such as a login identifier (we never see or store your password in plain text)",
  "Basic usage, such as pages opened while signed in, so we can see what people use",
  "Ordinary server logs: IP address, browser and the page requested",
]

const DEFAULT_PROCESSORS = [
  "Vercel — hosting and request logs",
  "Supabase — list signups and the shared unsubscribe list",
  "Resend — sending the emails you asked for",
]

export function TtpnPrivacy({
  siteName,
  siteHost,
  contactHref = "/contact",
  theme = "light",
  collects = DEFAULT_COLLECTS,
  processors = DEFAULT_PROCESSORS,
  ageNote = "The Service is for adults. It is not for anyone under 16, and we do not knowingly collect their information.",
  extra,
}: TtpnPrivacyProps) {
  const c = palette(theme)
  return (
    <Shell title="Privacy Policy" theme={theme}>
      <p className={`text-lg ${c.p}`}>
        {SELLER_NAME} operates {siteName} ({siteHost}). This page says what we collect, why, and how to ask about it.
        Australian privacy law applies, including the Australian Privacy Principles where they cover us.
      </p>
      <hr className={c.hr} />

      <LegalSection title="1. What we collect" theme={theme}>
        <ul className="list-disc pl-6 space-y-1">
          {collects.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          We do not ask for your street address. If paid plans open, card payments are handled by the payment provider
          and we never see or store full card numbers.
        </p>
      </LegalSection>

      <LegalSection title="2. Why we use it" theme={theme}>
        <ul className="list-disc pl-6 space-y-1">
          <li>To run the Service and your account</li>
          <li>To reply when you contact us, and to send the emails you asked for</li>
          <li>To keep the Service working and see which pages people actually use</li>
          <li>To meet a legal duty if one applies</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Who else sees it" theme={theme}>
        <p>We use a few service providers. They only get what they need for that job:</p>
        <ul className="list-disc pl-6 space-y-1">
          {processors.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>Some of them store data outside Australia. We do not sell personal information.</p>
      </LegalSection>

      <LegalSection title="4. Email and unsubscribing" theme={theme}>
        <p>
          We only email you about {siteName}, and only after you signed up. Every email has an unsubscribe link. When
          you unsubscribe, your address goes on a shared do-not-email list that every TTPN site checks before sending.
        </p>
      </LegalSection>

      <LegalSection title="5. How long we keep it" theme={theme}>
        <p>
          We keep account details while the account is open. If you ask us to delete them, we delete or anonymise them
          unless we must keep a record for a legal reason. List emails stay until you unsubscribe or ask us to remove
          them. An unsubscribed address stays on the do-not-email list so we never email it again.
        </p>
      </LegalSection>

      <LegalSection title="6. Your rights" theme={theme}>
        <p>
          You can ask for a copy of the personal information we hold, ask us to correct it, or ask us to delete it. Use
          the <ContactLink href={contactHref} theme={theme}>contact form</ContactLink>. We will answer within 30 days.
          If you are not happy with the answer, you can complain to the Office of the Australian Information
          Commissioner (oaic.gov.au).
        </p>
      </LegalSection>

      <LegalSection title="7. Children" theme={theme}>
        <p>{ageNote}</p>
      </LegalSection>

      {extra}

      <LegalSection title="8. Contact" theme={theme}>
        <ul className="list-disc pl-6 space-y-1">
          <li>Operator: {SELLER_NAME}, Queensland, Australia</li>
          <li>
            Contact: <ContactLink href={contactHref} theme={theme}>contact form</ContactLink>
          </li>
          <li>
            Refunds: <Link href="/refunds" className={c.link}>refunds page</Link>
          </li>
        </ul>
      </LegalSection>
    </Shell>
  )
}
