"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"

/**
 * "Keep me informed" signup popup.
 *
 * Same behaviour as the Intel Academy / OSINT101 popups that produced real signups:
 * opens once after 5 seconds, stays away for 30 days after it is closed or used,
 * has a honeypot, one email field and one button. Filling in the email and pressing
 * the button is the request to be informed. No checkbox and no extra legal copy
 * (Darrin's rule, 4 Dec 2026).
 *
 * It posts to this site's existing /api/subscribe with the source "popup". That route
 * saves the signup for this site only, through saveToHq (n8n hq-subscribe).
 * It must not send a welcome email: any later email has to carry a working unsubscribe
 * and go through the global email_suppressions check first.
 */

const HEADLINE = "Keep me informed"
const PROMISE = "Let me know when new bookkeeping, tax and payroll templates and lessons are added."
const BUTTON_LABEL = "Keep me informed"
const SOURCE = "popup"
const STORAGE_KEY = "allisons-keep-informed-seen"
const SHOW_AFTER_MS = 5000
const SUPPRESS_DAYS = 30
const ENDPOINT = "/api/subscribe"
const QUIET_PATHS = ["/sign-in", "/sign-up", "/account", "/checkout", "/dashboard", "/admin", "/payment", "/buy"]

function recentlySeen(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const days = (Date.now() - parseInt(raw, 10)) / (1000 * 60 * 60 * 24)
    return Number.isFinite(days) && days < SUPPRESS_DAYS
  } catch {
    return false
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()))
  } catch {
    /* storage blocked: the popup may show again, which is acceptable */
  }
}

export function KeepInformedPopup() {
  const pathname = usePathname() || "/"
  const quiet = QUIET_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [honeypot, setHoneypot] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (quiet || recentlySeen()) return
    const timer = window.setTimeout(() => setOpen(true), SHOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [quiet])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function close() {
    setOpen(false)
    markSeen()
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (honeypot !== "") {
      close()
      return
    }
    setStatus("loading")
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: SOURCE, website: honeypot }),
      })
      if (res.ok) {
        setStatus("done")
        markSeen()
      } else {
        setStatus("error")
      }
    } catch {
      setStatus("error")
    }
  }

  if (!open || quiet) return null

  return (
    <div
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        backgroundColor: "rgba(15, 23, 42, 0.6)",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="keep-informed-title"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 420,
          boxSizing: "border-box",
          padding: 28,
          borderRadius: 14,
          background: "#ffffff",
          color: "#0f172a",
          boxShadow: "0 24px 48px rgba(0, 0, 0, 0.35)",
          fontFamily: "inherit",
          lineHeight: 1.45,
        }}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          style={{
            position: "absolute",
            top: 10,
            right: 12,
            border: "none",
            background: "transparent",
            color: "#64748b",
            fontSize: 22,
            lineHeight: 1,
            cursor: "pointer",
          }}
        >
          ×
        </button>

        {status === "done" ? (
          <div style={{ textAlign: "center", padding: "8px 0" }}>
            <p id="keep-informed-title" style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 600 }}>
              Thanks, you&apos;re on the list.
            </p>
            <button
              type="button"
              onClick={close}
              style={{
                padding: "10px 22px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#0f172a",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <h2 id="keep-informed-title" style={{ margin: "0 0 8px", fontSize: 21, fontWeight: 700 }}>
              {HEADLINE}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 15, color: "#334155" }}>{PROMISE}</p>
            <label htmlFor="keep-informed-email" style={{ position: "absolute", left: -9999 }}>
              Email address
            </label>
            <input
              ref={inputRef}
              id="keep-informed-email"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                marginBottom: 12,
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#0f172a",
                fontSize: 15,
              }}
            />
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }}
            />
            <button
              type="submit"
              disabled={status === "loading"}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: 8,
                border: "none",
                background: "#0f172a",
                color: "#ffffff",
                fontSize: 15,
                fontWeight: 600,
                cursor: status === "loading" ? "wait" : "pointer",
                opacity: status === "loading" ? 0.7 : 1,
              }}
            >
              {status === "loading" ? "Saving…" : BUTTON_LABEL}
            </button>
            {status === "error" ? (
              <p role="alert" style={{ margin: "12px 0 0", fontSize: 13, color: "#b91c1c" }}>
                That didn&apos;t save. Please try again.
              </p>
            ) : null}
          </form>
        )}
      </div>
    </div>
  )
}
