import { useTranslation } from 'react-i18next'
import { useEffect, useLayoutEffect, useRef } from 'react'
import ChannelList from '../components/ChannelList.jsx'
import ChannelDialog from '../components/ChannelDialog.jsx'
import MessageForm from '../components/MessageForm.jsx'
import MessageList from '../components/MessageList.jsx'
import useChat from '../hooks/useChat.js'
import { useChatStore } from '../stores/chatStore.js'

function ChatContent({ channels, messages, username, logout }) {
  const { t } = useTranslation()
  const currentId = useChatStore((state) => state.currentChannelId)
  const setCurrentChannel = useChatStore((state) => state.setCurrentChannel)
  const modal = useChatStore((state) => state.modal)
  const target = channels.find(({ id }) => id === modal?.channelId)
  const dialogOpen = Boolean(modal && (modal.action === 'create' || target?.removable))
  const conversation = useRef(null)
  const focusAfterCreate = useRef(null)

  const channel = channels.find(({ id }) => id === currentId)
    ?? channels.find(({ name }) => name === 'general')
    ?? channels[0]
  const activeId = channel?.id ?? null

  useEffect(() => {
    // После создания Zustand может обновиться раньше, чем React получит новый список.
    if (currentId == null && activeId != null) setCurrentChannel(activeId)
  }, [activeId, currentId, setCurrentChannel])

  function selectCreatedChannel(id) {
    focusAfterCreate.current = id
    setCurrentChannel(id)
  }

  useLayoutEffect(() => {
    if (!modal && activeId != null && focusAfterCreate.current === activeId) {
      conversation.current?.querySelector('.message-form input')?.focus()
      focusAfterCreate.current = null
    }
  }, [modal, activeId])

  const visibleMessages = messages.filter(({ channelId }) => String(channelId) === String(activeId))

  return (
    <div className="chat-body">
      <ChannelList channels={channels} activeId={activeId} />
      {channel ? (
        <section
          ref={conversation}
          className="conversation"
          key={activeId}
          inert={dialogOpen}
          aria-hidden={dialogOpen}
        >
          <header>
            <h2>{t('channels.label', { name: channel.name })}</h2>
            <span>{t('messages.total', { total: visibleMessages.length })}</span>
          </header>
          <MessageList messages={visibleMessages} username={username} />
          <MessageForm channelId={activeId} logout={logout} />
        </section>
      ) : <p className="chat-status">{t('channels.empty')}</p>}
      {dialogOpen && (
        <ChannelDialog modal={modal} channel={target} logout={logout} onCreate={selectCreatedChannel} />
      )}
    </div>
  )
}

export default function ChatPage({ socket }) {
  const { t } = useTranslation()
  const { username, logout, channels, messages, isLoading, isError, retry, disconnected } = useChat(socket)

  return (
    <main className="chat">
      <div>
        {disconnected && <p className="connection-status" role="status">{t('chat.reconnecting')}</p>}
      </div>
      {isError ? (
        <div className="chat-status" role="alert">
          <p>{t('chat.loadError')}</p>
          <button type="button" onClick={retry}>{t('common.retry')}</button>
        </div>
      ) : isLoading ? (
        <p className="chat-status" role="status">{t('chat.loading')}</p>
      ) : (
        <ChatContent channels={channels} messages={messages} username={username} logout={logout} />
      )}
    </main>
  )
}
