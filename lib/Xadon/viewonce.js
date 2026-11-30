// XADON Premium - ViewOnce helpers (patched extraction)
// Safe helper: unwraps view-once content sent TO your bot for handling (anti-viewonce).
// Does not bypass anything remotely - only parses messages you already received.

export const VIEWONCE_KEYS = ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension']

/** Check if a message content is view-once wrapped */
export function isViewOnceWrapped(content) {
  if (!content) return false
  const msg = content?.message || content
  if (!msg || typeof msg !== 'object') return false
  return VIEWONCE_KEYS.some(k => !!msg[k])
}

/** Unwrap view-once to get inner { type, inner, wrapper } */
export function unwrapViewOnce(content) {
  if (!content) return null
  const root = content?.message || content
  if (!root || typeof root !== 'object') return null
  for (const key of VIEWONCE_KEYS) {
    if (root[key]?.message) {
      const inner = root[key].message
      const innerType = Object.keys(inner)[0] || 'unknown'
      return { wrapper: key, type: innerType, inner, full: root[key] }
    }
  }
  // also handle ephemeral wrapping viewonce
  if (root.ephemeralMessage?.message) {
    const eph = root.ephemeralMessage.message
    for (const key of VIEWONCE_KEYS) {
      if (eph[key]?.message) {
        const inner = eph[key].message
        return { wrapper: `ephemeralMessage/${key}`, type: Object.keys(inner)[0] || 'unknown', inner, full: eph[key] }
      }
    }
  }
  return null
}

/** Get view-once inner content directly (imageMessage / videoMessage / audioMessage) */
export function getViewOnceContent(content) {
  const unwrapped = unwrapViewOnce(content)
  return unwrapped?.inner || null
}

/** Extract readable text/caption from any message (for bots) */
export function extractTextContent(content) {
  if (!content) return ''
  const msg = content?.message || content
  if (!msg) return ''
  // handle viewonce/ephemeral wrapping automatically (patched extraction)
  const unwrapped = unwrapViewOnce({ message: msg })
  const target = unwrapped?.inner || msg?.ephemeralMessage?.message || msg
  return (
    target.conversation ||
    target.extendedTextMessage?.text ||
    target.imageMessage?.caption ||
    target.videoMessage?.caption ||
    target.documentMessage?.caption ||
    target.buttonsResponseMessage?.selectedDisplayText ||
    target.listResponseMessage?.title ||
    target.templateButtonReplyMessage?.selectedDisplayText ||
    target.interactiveResponseMessage?.body?.text ||
    ''
  )
}

export default { isViewOnceWrapped, unwrapViewOnce, getViewOnceContent, extractTextContent }
