// @ts-check

const test = require('ava').default
const generateWebhook = require('../lib/core/network/webhook').default

test('webhook body keeps multibyte characters split across chunks', async (t) => {
  const payload = Buffer.from(
    JSON.stringify({ update_id: 1, message: { text: 'héllo 🌍' } }),
    'utf8'
  )
  // split inside the 4-byte emoji sequence
  const cut = payload.indexOf(0xf0) + 2
  async function* chunks() {
    yield payload.subarray(0, cut)
    yield payload.subarray(cut)
  }
  const req = { method: 'POST', url: '/hook', [Symbol.asyncIterator]: chunks }
  const res = {
    writeHead(code) {
      this.statusCode = code
      return this
    },
    end() {},
  }
  let update
  await generateWebhook(
    () => true,
    async (u) => {
      update = u
    }
  )(req, res)
  t.is(update.message.text, 'héllo 🌍')
})
