function isId(value) {
  return Number.isInteger(value) || (typeof value === 'string' && value.trim() !== '')
}

export function isMessage(item) {
  return isId(item?.id) && isId(item.channelId)
    && typeof item.username === 'string' && typeof item.body === 'string'
}

export function isChannel(item) {
  return isId(item?.id) && typeof item.name === 'string' && typeof item.removable === 'boolean'
}

function mutationSignal(signal) {
  const timeout = AbortSignal.timeout(12_000)
  return signal ? AbortSignal.any([signal, timeout]) : timeout
}

async function request(path, token, options) {
  const response = await fetch(path, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`)
    error.status = response.status
    throw error
  }

  return response.json()
}

async function getList(path, token, signal, isValid) {
  const data = await request(path, token, { signal })
  if (!Array.isArray(data) || !data.every(isValid)) {
    throw new Error('INVALID_CHAT_RESPONSE')
  }
  return data
}

export function getChannels(token, signal) {
  return getList('/api/v1/channels', token, signal, isChannel)
}

export async function changeChannel(token, { action, id, name, signal }) {
  if (navigator.onLine === false) throw new Error('OFFLINE')

  const methods = { create: 'POST', rename: 'PATCH', remove: 'DELETE' }
  const path = action === 'create' ? '/api/v1/channels' : `/api/v1/channels/${encodeURIComponent(id)}`
  const options = { method: methods[action], signal: mutationSignal(signal) }
  if (action !== 'remove') {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify({ name })
  }

  const result = await request(path, token, options)
  if (!isId(result?.id) || (action !== 'create' && String(result.id) !== String(id))
    || (action !== 'remove' && !isChannel(result))) {
    throw new Error('INVALID_CHANNEL_RESPONSE')
  }
  return result
}

export function getMessages(token, signal) {
  return getList('/api/v1/messages', token, signal, isMessage)
}

export async function sendMessage(token, { body, channelId, username, signal }) {
  if (navigator.onLine === false) throw new Error('OFFLINE')

  const message = await request('/api/v1/messages', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body, channelId, username }),
    signal: mutationSignal(signal),
  })

  if (!isMessage(message) || String(message.channelId) !== String(channelId)
    || message.username !== username || message.body !== body) {
    throw new Error('INVALID_MESSAGE_RESPONSE')
  }
  return message
}
