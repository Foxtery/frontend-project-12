import filter from 'leo-profanity'

// Английский словарь уже загружен библиотекой.
filter.add(filter.getDictionary('ru'))

export function cleanText(text) {
  // Сама библиотека разделяет слова только по пробелам, точкам и запятым.
  const cleaned = filter.clean(text)
  return cleaned.replace(/[^\s.,!?;:…"«»“”()[\]{}—–-]+/gu, (part) => filter.clean(part))
}

export function cleanChannel(channel) {
  return { ...channel, name: cleanText(channel.name) }
}

export function cleanMessage(message) {
  return { ...message, body: cleanText(message.body) }
}
