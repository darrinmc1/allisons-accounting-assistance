import assert from "node:assert/strict"
import test from "node:test"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createHmac } from "node:crypto"

const root = process.cwd()
const read = (rel) => readFileSync(path.join(root, rel), "utf8")
const maybe = (rel) => (existsSync(path.join(root, rel)) ? read(rel) : "")

test("tokens match the HMAC used by AI for SMB (lowercase, trim, sha256 hex)", () => {
  const address = "  Tradie@Example.COM  "
  const secret = "fixture-secret-not-a-real-key"
  const token = createHmac("sha256", secret).update(address.trim().toLowerCase()).digest("hex")
  const source = read("lib/email/unsubscribe.ts")
  assert.match(source, /createHmac\("sha256", unsubscribeSecret\(\)\)/)
  assert.match(source, /normaliseEmail\(email\)/)
  assert.match(source, /\.digest\("hex"\)/)
  assert.equal(token.length, 64)
})

test("assertCanEmail fails closed when the list or signing secret is missing, or the lookup throws", () => {
  const source = read("lib/email/unsubscribe.ts")
  assert.match(source, /export async function assertCanEmail/)
  assert.match(source, /EMAIL_UNSUBSCRIBE_SECRET is not set, refusing to send/)
  assert.match(source, /no durable suppression list configured, refusing to send/)
  assert.match(source, /suppression list unreachable, refusing to send/)
  assert.match(source, /if \(categoryBlocked\(category, scope\)\) return false/)
  assert.ok(source.includes("return false"), "must return false rather than send")
})

test("the default From uses the site brand and never a personal name", () => {
  const source = read("lib/email/unsubscribe.ts")
  const brand = /export const SITE_BRAND = "([^"]+)"/.exec(source)?.[1]
  const from = /export const DEFAULT_FROM = "([^"]+)"/.exec(source)?.[1]
  assert.ok(brand && from, "SITE_BRAND and DEFAULT_FROM are set")
  assert.ok(from.includes(brand), "default From starts from the site brand")
  assert.match(from, /<[a-z0-9.-]+@send\.ttpn\.com\.au>/)
  assert.doesNotMatch(from, /darrin/i)
  assert.doesNotMatch(from, /example\.(com|org|net)/i)
  assert.match(source, /brandedFrom/)
  assert.match(source, /RESEND_FROM/)
  assert.match(source, /EMAIL_FROM/)
  assert.match(source, /RESEND_FROM_EMAIL/)
})

test("welcome mail carries a List-Unsubscribe header and a footer link", () => {
  const emailTs = read("lib/email.ts")
  assert.match(emailTs, /listUnsubscribeHeaders/)
  assert.match(emailTs, /emailFooter/)
  assert.match(emailTs, /assertCanEmail/)
  const unsub = read("lib/email/unsubscribe.ts")
  assert.match(unsub, /"List-Unsubscribe"/)
  assert.match(unsub, /"List-Unsubscribe-Post"/)
  assert.match(unsub, /List-Unsubscribe=One-Click/)
  assert.match(unsub, /\/unsubscribe\?/)
  assert.match(unsub, /\/api\/unsubscribe\?/)
})

test("the unsubscribe route never confirms an opt-out it did not store", () => {
  const route = read("app/api/unsubscribe/route.ts")
  assert.match(route, /status: 503/)
  assert.match(route, /suppressDurable/)
  assert.ok(
    route.indexOf("suppressDurable") < route.indexOf("{ ok: true"),
    "the durable write must happen before the success response",
  )
})

test("the suppression module refuses to guess and is global", () => {
  const mod = read("lib/email/suppression.ts")
  assert.match(mod, /suppression lookup failed/)
  assert.match(mod, /throw new Error/)
  assert.doesNotMatch(mod, /email_suppressions[^)]*site=/)
})

test("welcome copy makes no schedule or discount promise", () => {
  const emailTs = read("lib/email.ts")
  assert.doesNotMatch(emailTs, /weekly/i)
  assert.doesNotMatch(emailTs, /every week/i)
  assert.doesNotMatch(emailTs, /50%\s*off/i)
  assert.doesNotMatch(emailTs, /coming soon/i)
  assert.doesNotMatch(emailTs, /next week/i)
})

test("visitor-facing sends go through sendWelcome or the same fail-closed gate", () => {
  const subscribe = maybe("app/api/subscribe/route.ts")
  if (subscribe && /resend\.emails\.send|sendWelcome/.test(subscribe)) {
    assert.match(subscribe, /sendWelcome/)
    assert.doesNotMatch(subscribe, /resend\.emails\.send/)
  }
  const sendEmail = maybe("app/api/send-email/route.ts")
  if (!sendEmail) return
  assert.match(sendEmail, /brandedFrom/)
  const emailsVisitors = /cleanEmail\(to\)/.test(sendEmail) || /\bto,\s*$|\bto: to/.test(sendEmail)
  const ownerOnly = /OWNER_TO/.test(sendEmail)
  if (emailsVisitors && !ownerOnly) {
    assert.match(sendEmail, /assertCanEmail/)
    assert.match(sendEmail, /listUnsubscribeHeaders/)
  }
})

test("assertCanEmail takes a category: transactional always sends, helpful is blocked only by 'all', marketing by either", () => {
  const source = read("lib/email/unsubscribe.ts")
  assert.match(source, /export type EmailCategory = "transactional" \| "helpful" \| "marketing"/)
  assert.match(source, /export async function assertCanEmail\(email: string, category: EmailCategory\)/)
  assert.match(source, /if \(category === "transactional"\) return true/)
  assert.match(source, /if \(category === "marketing"\) return true/)
  assert.match(source, /return scope === "all"/)
})

test("the unsubscribe page offers marketing-only and stop-all, and one-click maps to all", () => {
  const route = read("app/api/unsubscribe/route.ts")
  assert.match(route, /parseScope\(body\.scope\)/)
  assert.match(route, /if \(oneClick\) scope = "all"/)
  assert.match(route, /suppressDurable\(\s*email,[\s\S]*?scope,\s*\)/)
  const pages = [
    "app/unsubscribe/page.tsx",
    "app/(marketing)/unsubscribe/page.tsx",
    "components/unsubscribe-form.tsx",
  ].map(maybe).join("\n")
  assert.match(pages, /Stop offers and sales emails/)
  assert.match(pages, /Stop all emails/)
  assert.match(pages, /JSON\.stringify\(\{ email, token, scope \}\)/)
})

test("suppression stores scope and only a signup lifts it", () => {
  const mod = read("lib/email/suppression.ts")
  assert.match(mod, /select=email,scope/)
  assert.match(mod, /export async function liftSuppression\(/)
  assert.match(mod, /method: "DELETE"/)
  assert.match(mod, /scope: parseScope\(scope\)/)
  const subscribe = read("app/api/subscribe/route.ts")
  assert.match(subscribe, /await liftSuppressionOnSignup\(/)
  const unsubscribe = read("app/api/unsubscribe/route.ts")
  assert.doesNotMatch(unsubscribe, /liftSuppression/)
})

test("welcome mail is tagged helpful", () => {
  const emailTs = read("lib/email.ts")
  assert.match(emailTs, /assertCanEmail\(args\.email, "helpful"\)/)
})
