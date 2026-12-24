import { useTranslation } from 'react-i18next'
import { useLayoutEffect, useRef } from 'react'

export default function MessageList({ messages, username }) {
  const { t } = useTranslation()
  const listRef = useRef(null)
  const atBottom = useRef(true)
  const last = messages.at(-1)

  useLayoutEffect(() => {
    const list = listRef.current
    if (list && (atBottom.current || last?.username === username)) {
      list.scrollTop = list.scrollHeight
      atBottom.current = true
    }
  }, [last?.id, last?.username, username])

  function handleScroll(event) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
    atBottom.current = scrollHeight - scrollTop - clientHeight < 32
  }

  if (messages.length === 0) {
    return <p className="chat-status">{t('messages.empty')}</p>
  }

  return (
    <ol ref={listRef} onScroll={handleScroll} className="messages" aria-label={t('messages.title')} tabIndex={0}>
      {messages.map(({ id, username, body }) => (
        <li key={id}>
          <strong>{username}</strong>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  )
}
