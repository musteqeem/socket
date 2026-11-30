import { randomBytes } from 'node:crypto'
import { generateWAMessageFromContent } from '../Utils/index.js'

const id = () => randomBytes(16).toString('hex')

const requireHttpUrl = (value, label) => {
  if (value == null || value === '') return undefined
  let parsed
  try {
    parsed = new URL(value)
  } catch {
    throw new TypeError(`${label} must be an absolute http(s) URL`)
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new TypeError(`${label} must use http or https`)
  }
  return parsed.toString()
}

const unifiedResponse = sections => ({
  botForwardedMessage: {
    message: {
      richResponseMessage: {
        unifiedResponse: {
          data: Buffer.from(JSON.stringify({ sections })).toString('base64')
        },
        contextInfo: {
          isForwarded: true,
          forwardOrigin: 4
        }
      }
    }
  }
})

const imagePrimitive = image => {
  if (!image?.url) return undefined
  const url = requireHttpUrl(image.url, 'image.url')
  const mimeType = image.mime_type || 'image/png'
  if (image.inline) {
    return {
      __typename: 'GenAIMarkdownTextUXPrimitive',
      text: '{{header}}.{{/header}}',
      inline_entities: [{
        __typename: 'GenAITextInlineEntity',
        key: 'header',
        metadata: {
          __typename: 'GenAILatexItem',
          latex_expression: '.',
          font_height: 24,
          padding: 4,
          latex_image: {
            __typename: 'GenAIMediaItem',
            mime_type: mimeType,
            url,
            url_fallback: url,
            width: image.width || 500,
            height: image.height || 500,
            expiration_timestamp_ms: Date.now() + 86400000
          }
        }
      }]
    }
  }
  return {
    __typename: 'GenAIImagePrimitive',
    preview_image: { __typename: 'GenAIMediaItem', mime_type: mimeType, url },
    full_image: { __typename: 'GenAIMediaItem', mime_type: mimeType, url }
  }
}

const cta = (label, toast = '') => ({
  label,
  state: 'PENDING',
  kind: 'OTHER',
  tool_call_id: id(),
  toast: { label: toast, __typename: 'GenAI3PExtWidgetToast' },
  __typename: 'GenAI3PExtWidgetCTA'
})

const makeCardPrimitive = card => ({
  __typename: 'GenAI3PExtWidgetPrimitive',
  header: {
    __typename: 'GenAI3PExtWidgetStandardHeader',
    title: String(card?.title || '')
  },
  body: {
    __typename: 'GenAI3PExtCalendarEventList',
    ctas: (card?.buttons || []).map(label => cta(String(label), String(card?.toast || ''))),
    sections: []
  }
})

/** Rich WhatsApp response helpers adapted from @vansnowi/baileys. */
export const makeRichMessageMethods = relayMessage => ({
  richMenu: async (target, content = {}) => {
    if (!target || typeof target !== 'string') throw new TypeError('target must be a chat JID')
    const sections = []
    const header = content.header || {}
    if (header.disclaimer) {
      sections.push({
        __typename: 'GenAIUnifiedResponseSection',
        view_model: {
          __typename: 'GenAISingleLayoutViewModel',
          primitive: {
            __typename: 'FOATextPrimitive',
            text: String(header.disclaimerText || ' ')
          }
        }
      })
    }
    if (header.title) {
      sections.push({
        __typename: 'GenAIUnifiedResponseSection',
        view_model: {
          __typename: 'GenAISingleLayoutViewModel',
          primitive: { __typename: 'FOATextPrimitive', text: `# ${String(header.title)}` }
        }
      })
    }
    if (header.image?.url) {
      sections.push({
        __typename: 'GenAIUnifiedResponseSection',
        view_model: { __typename: 'GenAISingleLayoutViewModel', primitive: imagePrimitive(header.image) }
      })
    }

    const body = content.body || {}
    if (body.carousel || body.row) {
      const cards = Array.isArray(body.cards) ? body.cards : []
      if (cards.length) {
        sections.push({
          __typename: 'GenAIUnifiedResponseSection',
          view_model: {
            __typename: body.carousel ? 'GenAIHScrollLayoutViewModel' : 'GenAIActionRowLayoutViewModel',
            primitives: cards.map(makeCardPrimitive)
          }
        })
      }
    } else if (Array.isArray(body.buttons) && body.buttons.length) {
      sections.push({
        __typename: 'GenAIUnifiedResponseSection',
        view_model: {
          __typename: 'GenAISingleLayoutViewModel',
          primitive: {
            __typename: 'GenAI3PExtWidgetPrimitive',
            header: { __typename: 'GenAI3PExtWidgetStandardHeader', title: String(body.title || '') },
            body: {
              __typename: 'GenAI3PExtCalendarEventList',
              ctas: body.buttons.map(label => cta(String(label), String(body.toast || ''))),
              sections: []
            }
          }
        }
      })
    }

    const footer = content.footer
    if (footer) {
      const footerImage = footer.image?.url ? imagePrimitive({ ...footer.image, inline: true }) : undefined
      const primitives = []
      if (footerImage) primitives.push(footerImage)
      const url = requireHttpUrl(footer.url, 'footer.url')
      if (url) {
        primitives.push({
          __typename: 'GenAIFooterActionPrimitive',
          cta_text: String(footer.text || 'Open link'),
          cta_type: 'OPEN_URL',
          cta_url: url
        })
      }
      if (primitives.length) {
        sections.push({
          __typename: 'GenAIUnifiedResponseSection',
          view_model: { __typename: 'GenAIActionRowLayoutViewModel', primitives }
        })
      }
    }

    if (!sections.length) throw new TypeError('richMenu requires at least one header, body, or footer item')
    const message = unifiedResponse(sections)
    if (header.disclaimer) {
      message.messageContextInfo = {
        botMetadata: { messageDisclaimerText: String(header.disclaimerText || ' ') }
      }
    }
    const waMessage = generateWAMessageFromContent(target, message, {})
    await relayMessage(target, waMessage.message, { messageId: waMessage.key.id })
    return waMessage
  },

  /** Experimental: this sends raw HTML markup in a rich-response payload. */
  sendHtml: async (jid, html = '') => {
    if (!jid || typeof jid !== 'string') throw new TypeError('jid must be a chat JID')
    const payload = String(html).trim()
    if (!payload) throw new TypeError('html must not be empty')
    if (payload.length > 65536) throw new RangeError('html must be 65536 characters or fewer')
    const data = {
      __typename: 'GenAIUnifiedResponse',
      response_id: id(),
      sections: [{
        __typename: 'GenAIUnifiedResponseSection',
        view_model: {
          __typename: 'GenAISingleLayoutViewModel',
          primitive: {
            __typename: 'FOAHtmlPrimitiveDemoDONOTUSE',
            trusted_sources: [],
            payload
          }
        }
      }]
    }
    const waMessage = generateWAMessageFromContent(jid, {
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            unifiedResponse: { data: Buffer.from(JSON.stringify(data)).toString('base64') },
            contextInfo: { isForwarded: true, forwardOrigin: 4 }
          }
        }
      }
    }, {})
    await relayMessage(jid, waMessage.message, { messageId: waMessage.key.id })
    return waMessage
  }
})
