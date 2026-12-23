export async function requestLogin({ username, password }) {
  let response
  try {
    response = await fetch('/api/v1/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
  } catch (cause) {
    throw new Error('NETWORK_ERROR', { cause })
  }

  if (response.status === 401) {
    throw new Error('INVALID_CREDENTIALS')
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()
  if (typeof data?.token !== 'string' || !data.token.trim()
    || typeof data.username !== 'string' || !data.username.trim()) {
    throw new Error('INVALID_LOGIN_RESPONSE')
  }

  return { token: data.token, username: data.username }
}
