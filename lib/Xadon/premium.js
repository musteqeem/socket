// XADON Premium Pack - themes, HD profile, relay flags, WebUI (experimental), image-poll
export const XADON_VERSION = '1.0.0 PREMIUM'
export const XADON_TAGLINE = 'Next-generation WhatsApp Web API - enterprise stability, 40+ message types'

export const XADON_THEMES = {
  dark: { name: 'XADON Dark', footer: '⚡ XADON • Dark', headerColor: '#0f0f0f', accent: '⚫' },
  neon: { name: 'XADON Neon', footer: '⚡ XADON • Neon', headerColor: '#00ff88', accent: '🟢' },
  gold: { name: 'XADON Gold', footer: '👑 XADON • Gold Premium', headerColor: '#FFD700', accent: '🟡' },
  crimson: { name: 'XADON Crimson', footer: '🔥 XADON • Crimson', headerColor: '#DC143C', accent: '🔴' },
  ocean: { name: 'XADON Ocean', footer: '🌊 XADON • Ocean', headerColor: '#1E90FF', accent: '🔵' }
}

export function xadonTheme(name = 'dark') {
  return XADON_THEMES[name] || XADON_THEMES.dark
}

export function themedFooter(themeName = 'dark', custom = '') {
  const t = xadonTheme(themeName)
  return `${t.accent} ${custom ? custom + ' • ' : ''}${t.footer}`
}

/** Normalize sock.user.id vs jid shapes (sock.user.jid never existed in v7) */
export function normalizeUserJid(sockOrUserOrJid) {
  if (!sockOrUserOrJid) return null
  if (typeof sockOrUserOrJid === 'string') return sockOrUserOrJid
  if (sockOrUserOrJid.user?.id) return sockOrUserOrJid.user.id
  if (sockOrUserOrJid.id) return sockOrUserOrJid.id
  if (sockOrUserOrJid.jid) return sockOrUserOrJid.jid
  return null
}

/** Relay flags ported from vansnowi-style forks: isSecret / protected / me */
export function withRelayFlags(content, { isSecret, isProtected, me } = {}) {
  // Returns { content, options } passthrough - sock.sendMessage(jid, content, { isSecret, protected, me })
  const options = {}
  if (typeof isSecret !== 'undefined') options.isSecret = isSecret
  if (typeof isProtected !== 'undefined') options.protected = isProtected
  if (typeof me !== 'undefined') options.me = me
  return { content, options }
}

/** Experimental Inline WebUI - renders HTML inside bubble (may break on WA updates) */
export async function sendInlineWebUI(sock, jid, html, opts = {}) {
  // Uses richMessage path if available, else fallback to richMenu-style
  if (typeof sock.sendHtml === 'function') {
    return sock.sendHtml(jid, html, opts)
  }
  throw new Error('sendInlineWebUI: sock.sendHtml not available in this build. Use richMenu or update XADON.')
}

/** HD profile picture - skip forced 640x640 downscale */
export function hdProfileOptions({ full = true, width = 1024, height = 1024, quality = 92 } = {}) {
  return { full, width, height, quality }
}

export default { XADON_VERSION, XADON_THEMES, xadonTheme, themedFooter, normalizeUserJid, withRelayFlags, sendInlineWebUI, hdProfileOptions }
