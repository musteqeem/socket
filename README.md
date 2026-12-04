<div align="center">

# ⚡ XADON
### XADON v1.0.0 PREMIUM — Next-Generation WhatsApp Web API

> Enterprise-grade stability • Newsletter media fixes • Full interactive messages • Albums • 40+ extended types • ViewOnce tools • Themes

[![npm version](https://img.shields.io/npm/v/xadon?style=for-the-badge&logo=npm&color=red)](https://www.npmjs.com/package/xadon)
[![npm downloads](https://img.shields.io/npm/dm/xadon?style=for-the-badge&logo=npm)](https://www.npmjs.com/package/xadon)
[![license MIT](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](./LICENSE)
[![node >=20](https://img.shields.io/badge/node-%3E%3D20-339933?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![ESM only](https://img.shields.io/badge/ESM-only-yellow?style=for-the-badge&logo=javascript)](https://nodejs.org)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Multi--Device-25D366?style=for-the-badge&logo=whatsapp)](https://github.com/WhiskeySockets/Baileys)

**`npm i xadon` — one word. Powerful. Premium.**

[🚀 Quick Start](#-quick-start-60-seconds) • [💎 Premium Pack](#-xadon-premium-pack-v100---first-stage) • [📖 Full Docs](#-table-of-contents) • [👁️ View Once Guide](./docs/view-once-guard.md) • [🎨 Themes](#3-themes--relay-flags--hd-profile)

</div>

> [!IMPORTANT]
> **XADON** is a community fork maintained by **Musteqeem(Future scientist)**. It is NOT an official WhatsApp or Baileys release.
> Upstream: https://github.com/WhiskeySockets/Baileys
> Please keep upstream credits. See [ATTRIBUTION.md](./ATTRIBUTION.md) and [NOTICE.md](./NOTICE.md).

### 🚀 Quick Start (60 seconds)

**1. Install**
```bash
npm i xadon@latest
# peer helpers (pick at least one for media)
npm i sharp ws qr
# optional: jimp / @napi-rs/image / better-sqlite3 / fluent-ffmpeg
```

**2. Connect (ESM & CJS both work)**
```javascript
// ESM
import { makeWASocket, useMultiFileAuthState, DisconnectReason, delay } from 'xadon'
// CJS
// const { makeWASocket } = require('xadon')

const { state, saveCreds } = await useMultiFileAuthState('session')
const sock = makeWASocket({ auth: state, printQRInTerminal: true })
sock.ev.on('creds.update', saveCreds)

sock.ev.on('connection.update', async (u) => {
  const { connection, lastDisconnect, qr } = u
  if (qr && !sock.authState.creds.registered) {
    const code = await sock.requestPairingCode('2348012345678') // your number
    console.log('Pairing code:', code)
  }
  if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) {
    console.log('Reconnecting...')
  }
  if (connection === 'open') console.log('✅ XADON connected!')
})

sock.ev.on('messages.upsert', async ({ messages }) => {
  const m = messages[0]
  if (!m.message || m.key.fromMe) return
  await sock.sendMessage(m.key.remoteJid, { text: '⚡ Hello from XADON!' }, { quoted: m })
})
```

**3. Publish your bot with XADON**
```json
{ "dependencies": { "xadon": "latest" } }
```

### ⚡ Why XADON?
- ✅ Newsletter media upload fixes (image / video / album to channels)
- ✅ Full interactive messages: buttons, lists, native flows, carousels, templates
- ✅ Albums, polls, products, events, sticker-pack, view-once, ephemeral + 40+ types
- ✅ `richMenu()` + experimental `sendHtml()` helpers
- ✅ Lightweight, ESM-only, Node >=20, minimal dependencies
- ✅ Anti-ban safe wrappers, no obfuscation, no auto-follow

### 📥 Install
```bash
npm i xadon@latest
```


### 💎 XADON PREMIUM PACK (v1.0.0 - First Stage)
Exclusive helpers that make XADON truly PREMIUM vs plain forks:

**1. Patched View-Once Extraction (anti-viewonce safe)**
```javascript
import { unwrapViewOnce, getViewOnceContent, isViewOnceWrapped } from 'xadon'

sock.ev.on('messages.upsert', async ({ messages }) => {
  for (const m of messages) {
    if (isViewOnceWrapped(m.message)) {
      const data = unwrapViewOnce(m.message)
      console.log('ViewOnce type:', data.type) // imageMessage / videoMessage / audioMessage
      console.log('Inner:', data.inner)
      // re-send to yourself / save
      // await sock.sendMessage(yourJid, { text: 'Got viewonce: ' + data.type })
    }
  }
})
```

**2. Classic Reliable Menus (fixes interactive not rendering)**
```javascript
import { buildButtonsMessage, buildListMessage } from 'xadon'

const btn = buildButtonsMessage({
  text: 'Hello Brother — pick option',
  footer: '⚡ XADON',
  buttons: [{ id: '.owner', text: 'Owner' }, { id: '.menu', text: 'Menu' }]
})
await sock.sendMessage(jid, btn)

const list = buildListMessage({
  title: 'Menu — 100+ commands',
  description: 'Pick category',
  buttonText: 'Categories',
  sections: [{ title: 'Main', rows: [{ title: 'AI', description: 'AI cmds', id: '.ai' }] }]
})
await sock.sendMessage(jid, list)
```

**3. Themes + Relay Flags + HD Profile**
```javascript
import { xadonTheme, themedFooter, withRelayFlags, normalizeUserJid } from 'xadon'

const theme = xadonTheme('gold') // dark / neon / gold / crimson / ocean
await sock.sendMessage(jid, { text: 'Hi', footer: themedFooter('gold', 'My Bot') })

// secret / protected relay (vansnowi-style)
const { content, options } = withRelayFlags({ text: 'hi' }, { isSecret: true })
await sock.sendMessage(jid, content, options)

// fix sock.user.jid bug
const myJid = normalizeUserJid(sock)
```

**4. WebUI (experimental) + richMenu (already included)**
```javascript
// HTML inside bubble - may break on WA updates, test first
// await sock.sendHtml(jid, '<h1>Hi</h1>')
await sock.richMenu(jid, { header: { title: 'Support' }, body: { title: 'Choose', buttons: ['Help'] } })
```

<div align="center">

### 👁️ View Once on linked devices

> WhatsApp may withhold View Once media before it reaches a web-class companion. XADON can detect and safely handle the empty event, but cannot recover media that WhatsApp never delivered.

[![View Once Guide](https://img.shields.io/badge/OPEN-VIEW%20ONCE%20GUIDE-6f42c1?style=for-the-badge&logo=github)](./docs/view-once-guard.md)

</div>

---

# 🌱 xadon

<p align="center">
   A lightweight, dependency-minimal Baileys v7 fork with newsletter media upload fixes, interactive messages, albums, and extended message type support.
   <br><br>
   <a href="https://www.npmjs.com/package/xadon">
      <img src="https://img.shields.io/npm/v/xadon?style=for-the-badge&logo=npm"/>
   </a>
   <a href="https://www.npmjs.com/package/xadon">
      <img src="https://img.shields.io/npm/dm/xadon?style=for-the-badge&logo=npm"/>
   </a>
   <a href="https://github.com/itsliaaa/baileys">
      <img src="https://img.shields.io/github/stars/itsliaaa/baileys?style=for-the-badge&logo=github"/>
   </a>
   <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge"/>
   </a>
   <a href="https://nodejs.org">
      <img src="https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&labelColor=green&logoColor=white&style=for-the-badge"/>
   </a>
   <a href="https://bun.sh">
      <img src="https://img.shields.io/badge/bun-%3E%3D1.2-fbf0df?logo=bun&labelColor=14151a&logoColor=white&style=for-the-badge"/>
   </a>
   <a href="#">
      <img src="https://img.shields.io/badge/ESM-only?logo=javascript&labelColor=yellow&logoColor=black&style=for-the-badge"/>
   </a>
</p>

> [!IMPORTANT]
> Baileys is maintained upstream by the WhiskeySockets project. XADON is a community fork and is not an official WhatsApp or Baileys release:
>
> https://github.com/WhiskeySockets/Baileys
>
> **Forking is completely acceptable. Removing attribution, contributor credits, or modification history is not.**
>
> **Keep the upstream credits and license notices. Read the included [NOTICE.md](./NOTICE.md) and [ATTRIBUTION.md](./ATTRIBUTION.md).**
>
> Thank you. 🤍
