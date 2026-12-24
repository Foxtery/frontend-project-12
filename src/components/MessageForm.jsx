import { useRef } from 'react'
import useSendMessage from '../hooks/useSendMessage.js'
import { useChatStore } from '../stores/chatStore.js'

export default function MessageForm({ channelId, logout }) {
  const inputRef = useRef(null)
  const body = useChatStore((state) => state.drafts[channelId] ?? '')
  const error = useChatStore((state) => state.sendErrors[channelId])
  const setDraft = useChatStore((state) => state.setDraft)
  const { send, isSending } = useSendMessage(channelId, logout)
  const disabled = !body.trim() || channelId == null || isSending

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled) return
    if (await send(body)) inputRef.current?.focus()
  }

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      {error && <p role="alert">{error}</p>}
      <input
        ref={inputRef}
        type="text"
        name="body"
        aria-label="Новое сообщение"
        placeholder="Введите сообщение..."
        value={body}
        readOnly={isSending}
        onChange={(event) => setDraft(channelId, event.target.value)}
      />
      <button type="submit" disabled={disabled}>
        {isSending ? 'Отправка...' : 'Отправить'}
      </button>
    </form>
  )
}
