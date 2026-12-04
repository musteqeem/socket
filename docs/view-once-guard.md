<div align="center">

[![XADON View Once Guide](https://img.shields.io/badge/XADON-View--Once%20Guide-6f42c1?style=for-the-badge)](../README.md#view-once-messages-on-linked-devices)

</div>

# View Once messages on linked devices

> **Short version:** On a web-class linked device, WhatsApp may withhold View Once media before it reaches XADON. When that happens, there is no image, video, or voice note for the bot to read or download. Detect the empty event, log it clearly, and continue handling other messages.

View Once media is designed to disappear after it has been opened. XADON connects as a linked companion; it cannot recover media that WhatsApp does not send to that device. A missing message body or media key is not a download bug, and retrying a download will not restore the content.

## What an incoming event may look like

Depending on the WhatsApp and Baileys/XADON version, a View Once event may arrive without `message`, for example with `key.isViewOnce === true`. Some empty events instead include the stub parameter `Message absent from node`. In either case, code must not assume every `messages.upsert` item has readable content.

Quoted View Once media may also have an empty `mediaKey`. Check for that before calling the media downloader; otherwise the download can fail with an opaque error.

## Recommended handling

Classify each event before processing it:

- **Content available:** process as usual.
- **View Once unavailable:** log a clear notice and skip it.
- **Other empty event:** log the stub details for diagnosis and continue.

This pattern deliberately does not bypass WhatsApp's delivery restrictions or try to retrieve withheld media.

## Example: safely handle messages and media

Use Node.js 20 or newer. Install XADON with `npm i xadon`. Save the following as `view-once-guard.mjs` and run it with `AUTH_DIR=./auth node view-once-guard.mjs`.

```js
import {
  makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  downloadMediaMessage,
  normalizeMessageContent,
} from 'xadon'

const AUTH_DIR = process.env.AUTH_DIR ?? './auth'
const ABSENT = 'Message absent from node'

// A View Once event can be an empty envelope rather than a message with media.
function classify(msg) {
  if (msg.message) return 'content'
  if (msg.key?.isViewOnce) return 'view_once_unavailable'
  if ((msg.messageStubParameters ?? []).includes(ABSENT)) return 'absent_from_node'
  return 'no_content'
}

function mediaOf(message) {
  const content = normalizeMessageContent(message) ?? {}
  return content.imageMessage
    ?? content.videoMessage
    ?? content.audioMessage
    ?? content.documentMessage
    ?? null
}

async function safeDownload(msg) {
  const media = mediaOf(msg.message)
  if (!media) return null

  if (!media.mediaKey || media.mediaKey.length === 0) {
    console.warn('Media is not available on this device (empty mediaKey):', msg.key.id)
    return null
  }

  return downloadMediaMessage(msg, 'buffer', {})
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
  const sock = makeWASocket({ auth: state })
  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) console.log('Scan this QR code to link the device:', qr)
    if (connection !== 'close') return

    const code = lastDisconnect?.error?.output?.statusCode
    if (code === DisconnectReason.loggedOut || code === DisconnectReason.connectionReplaced) {
      console.error(code === DisconnectReason.loggedOut
        ? 'Logged out: create a new linked session.'
        : 'Session replaced: stop the other connected process.')
      process.exit(1)
    }

    setTimeout(start, 5_000)
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    for (const msg of messages) {
      const kind = classify(msg)

      if (kind === 'view_once_unavailable') {
        console.info('View Once media is not available on this device.', {
          id: msg.key.id,
          chat: msg.key.remoteJid,
          type,
        })
        continue
      }

      if (kind !== 'content') {
        console.warn('Message arrived without readable content.', {
          id: msg.key.id,
          kind,
          stub: msg.messageStubType,
          params: msg.messageStubParameters,
        })
        continue
      }

      try {
        const file = await safeDownload(msg)
        console.log('Message', msg.key.id, file ? `media: ${file.length} bytes` : 'no downloadable media')
      } catch (error) {
        console.error('Media download failed:', msg.key.id, error.message)
      }
    }
  })
}

start()
```

## About reports and workarounds

The behavior described here has been reported for Baileys linked-device sessions, including reports that View Once notifications can be acknowledged without a content-bearing `messages.upsert` event. Treat those reports as version-specific observations, not a guarantee that every account or release behaves identically. Check the upstream issue tracker for current status:

- [Baileys issue #2930](https://github.com/WhiskeySockets/Baileys/issues/2930)
- [Baileys issue #2907](https://github.com/WhiskeySockets/Baileys/issues/2907)
- [Whatsmeow issue #1362](https://github.com/tulir/whatsmeow/issues/1362)

Do not rely on re-pairing as a different device type to obtain unavailable media. Such behavior may be experimental, account-dependent, or removed by WhatsApp, and re-pairing can disrupt an otherwise working session. In particular, avoid risking a Business account's existing session to test an unofficial workaround.

**For bot operators:** make missing content a normal, non-fatal case. If useful, tell the sender that View Once media cannot be opened on this linked device, then carry on with the rest of the batch.
