async function requestAuth(path, { username, password }, signal) {
  let response
  try {
    response = await fetch(path, {
      signal,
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
  if (response.status === 409) {
    throw new Error('USERNAME_TAKEN')
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()
  if (typeof data?.token !== 'string' || !data.token.trim()
    || typeof data.username !== 'string' || !data.username.trim()) {
    throw new Error('INVALID_AUTH_RESPONSE')
  }

  return { token: data.token, username: data.username }
}

export function requestLogin(values, signal) {
  return requestAuth('/api/v1/login', values, signal)
}

export function requestSignup(values, signal) {
  return requestAuth('/api/v1/signup', values, signal)
}
