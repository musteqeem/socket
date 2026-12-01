# Security Policy

## Supported Versions

We actively support security updates for:

| Version | Supported |
| ------- | ------------------ |
| 1.0.x (xadon latest) | :white_check_mark: |
| < 1.0.0 | :x: |

> XADON is a community fork of Baileys upstream. It is NOT an official WhatsApp release. Please keep upstream credits (see ATTRIBUTION.md / NOTICE.md).

## Reporting a Vulnerability

**Please do NOT open a public issue for security vulnerabilities.**

Use GitHub Private Vulnerability Reporting:

https://github.com/musteqeem/socket/security/advisories/new

Or contact: https://musteqeem.vercel.app / https://t.me/xadonite

What to include:
- Affected version (xadon at 1.0.0, commit hash)
- Steps to reproduce / PoC
- Impact (RCE, secret leak, auth bypass, spam/abuse, etc.)
- Logs with session IDs / numbers redacted

We aim to acknowledge within 48 hours, triage within 7 days, patch critical auth/session issues on priority.

## Scope

In scope:
- lib/ auth, pairing-code, QR, creds handling (useMultiFileAuthState)
- Newsletter / media upload, interactive messages, albums, view-once helpers
- WAProto/ protocol handling, dependency supply-chain (package.json)
- Secret leakage via examples, logs, tests

Out of scope:
- WhatsApp bans / anti-ban effectiveness
- Spam / bulk-messaging abuse
- Upstream WhatsApp Web breakages

## Safe Use Rules

1. NEVER commit session/, auth_info/, creds.json, *.session, .env
2. NEVER share QR / pairing code publicly
3. Enable 2FA, use Push Protection (already ON)
4. Keep dependencies updated - Dependabot ON
5. Do not use for spam - violates WhatsApp ToS
