import test from 'node:test'
import assert from 'node:assert/strict'
import { makeRichMessageMethods } from '../lib/Socket/rich-message.js'

test('richMenu sends a message and returns the generated WhatsApp message', async () => {
  let sent
  const methods = makeRichMessageMethods(async (...args) => { sent = args })
  const result = await methods.richMenu('12345@s.whatsapp.net', {
    header: { title: 'Help' },
    body: { title: 'Pick one', buttons: ['FAQ', 'Contact'] },
    footer: { text: 'Docs', url: 'https://example.com/docs' }
  })
  assert.ok(result.key.id)
  assert.equal(sent[0], '12345@s.whatsapp.net')
  assert.equal(sent[2].messageId, result.key.id)
  assert.ok(sent[1].botForwardedMessage)
})

test('richMenu rejects non-http(s) footer URLs', async () => {
  const methods = makeRichMessageMethods(async () => {})
  await assert.rejects(
    methods.richMenu('12345@s.whatsapp.net', {
      footer: { text: 'bad', url: 'javascript:alert(1)' }
    }),
    /http or https/
  )
})

test('sendHtml is marked experimental and sends through relayMessage', async () => {
  let sent
  const methods = makeRichMessageMethods(async (...args) => { sent = args })
  const result = await methods.sendHtml('12345@s.whatsapp.net', '<p>Hello</p>')
  assert.ok(result.key.id)
  assert.equal(sent[0], '12345@s.whatsapp.net')
  assert.equal(sent[2].messageId, result.key.id)
  assert.ok(sent[1].botForwardedMessage)
})

test('sendHtml rejects empty and oversized payloads', async () => {
  const methods = makeRichMessageMethods(async () => {})
  await assert.rejects(methods.sendHtml('12345@s.whatsapp.net', '  '), /must not be empty/)
  await assert.rejects(methods.sendHtml('12345@s.whatsapp.net', 'x'.repeat(65537)), /65536/)
})
