import { useTranslation } from 'react-i18next'
import { useRef } from 'react'
import useSendMessage from '../hooks/useSendMessage.js'
import { useChatStore } from '../stores/chatStore.js'

export default function MessageForm({ channelId, logout }) {
  const { t } = useTranslation()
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
      {error && <p role="alert">{t(error)}</p>}
      <input
        ref={inputRef}
        type="text"
        name="body"
        aria-label={t('messages.new')}
        placeholder={t('messages.placeholder')}
        value={body}
        readOnly={isSending}
        onChange={(event) => setDraft(channelId, event.target.value)}
      />
      <button type="submit" disabled={disabled}>
        {isSending ? t('messages.sending') : t('common.send')}
      </button>
    </form>
  )
}
