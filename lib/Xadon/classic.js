// XADON Premium - Classic reliable menus (buttons / list / carousel)
// Why: interactiveMessage/nativeFlow often doesn't render on many WA clients.
// These classic builders render reliably on Android / iOS / Web / Desktop.

export function buildButtonsMessage({ text, footer, buttons = [], image, video } = {}) {
  if (!text) throw new TypeError('buildButtonsMessage: text is required')
  if (!Array.isArray(buttons) || buttons.length === 0) throw new TypeError('buildButtonsMessage: buttons[1-3] required')
  const content = { text: text.slice(0, 1024), footer: footer?.slice(0, 1024), buttons: buttons.slice(0, 3).map((b, i) => ({
    buttonId: b.id || b.buttonId || `btn_${i}`,
    buttonText: { displayText: (b.text || b.displayText || 'Button').slice(0, 30) },
    type: 1
  })) }
  if (image) content.image = image
  if (video) content.video = video
  return content
}

export function buildListMessage({ title, description, buttonText, sections = [], footer } = {}) {
  if (!title) throw new TypeError('buildListMessage: title is required')
  if (!sections.length) throw new TypeError('buildListMessage: sections required')
  return {
    title: title.slice(0, 512),
    text: description?.slice(0, 1024) || title.slice(0, 1024),
    footer: footer?.slice(0, 1024),
    buttonText: (buttonText || 'Select').slice(0, 30),
    sections: sections.map(s => ({
      title: (s.title || 'Section').slice(0, 60),
      rows: (s.rows || []).map(r => ({
        title: (r.title || 'Option').slice(0, 60),
        description: (r.description || '').slice(0, 120),
        rowId: r.id || r.rowId || `row_${Math.random().toString(36).slice(2, 8)}`
      }))
    }))
  }
}

export function buildCarouselMessage({ text, footer, cards = [] } = {}) {
  if (!cards.length) throw new TypeError('buildCarouselMessage: cards required')
  return {
    text: (text || 'Choose').slice(0, 1024),
    footer: footer?.slice(0, 1024),
    cards: cards.map(c => ({
      text: (c.text || '').slice(0, 512),
      image: c.image,
      video: c.image && !c.video ? undefined : c.video,
      buttons: (c.buttons || []).slice(0, 3).map((b, i) => ({
        displayText: (b.displayText || b.text || 'Open').slice(0, 30),
        id: b.id || `card_${i}`,
        type: b.url ? 'cta_url' : b.call ? 'cta_call' : 'quick_reply',
        url: b.url,
        call: b.call
      }))
    }))
  }
}

export async function sendClassicMessage(sock, jid, content, opts = {}) {
  // content from builders above -> goes through standard sendMessage for max compat
  return sock.sendMessage(jid, content, opts)
}

export default { buildButtonsMessage, buildListMessage, buildCarouselMessage, sendClassicMessage }
