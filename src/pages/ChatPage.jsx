import { useEffect } from 'react'
import ChannelList from '../components/ChannelList.jsx'
import MessageForm from '../components/MessageForm.jsx'
import MessageList from '../components/MessageList.jsx'
import useChat from '../hooks/useChat.js'
import { useChatStore } from '../stores/chatStore.js'

function ChatContent({ channels, messages, username, logout }) {
  const currentId = useChatStore((state) => state.currentChannelId)
  const setCurrentChannel = useChatStore((state) => state.setCurrentChannel)

  const channel = channels.find(({ id }) => id === currentId)
    ?? channels.find(({ name }) => name === 'general')
    ?? channels[0]
  const activeId = channel?.id ?? null

  useEffect(() => {
    if (activeId !== currentId) setCurrentChannel(activeId)
  }, [activeId, currentId, setCurrentChannel])

  if (!channel) return <p className="chat-status">Нет доступных каналов</p>

  const visibleMessages = messages.filter(({ channelId }) => String(channelId) === String(activeId))

  return (
    <div className="chat-body">
      <ChannelList channels={channels} activeId={activeId} />
      <section className="conversation" key={activeId}>
        <header>
          <h2># {channel.name}</h2>
          <span>Сообщений: {visibleMessages.length}</span>
        </header>
        <MessageList messages={visibleMessages} username={username} />
        <MessageForm channelId={activeId} logout={logout} />
      </section>
    </div>
  )
}

export default function ChatPage({ socket }) {
  const { username, logout, channels, messages, isLoading, isError, retry, disconnected } = useChat(socket)

  return (
    <main className="chat">
      <header>
        <div className="chat-header">
          <h1>Hexlet Chat</h1>
          <span>{username}</span>
          <button type="button" onClick={logout}>Выйти</button>
        </div>
        {disconnected && <p className="connection-status" role="status">Соединение потеряно. Переподключение...</p>}
      </header>
      {isError ? (
        <div className="chat-status" role="alert">
          <p>Не удалось загрузить данные чата</p>
          <button type="button" onClick={retry}>Повторить</button>
        </div>
      ) : isLoading ? (
        <p className="chat-status" role="status">Загрузка...</p>
      ) : (
        <ChatContent channels={channels} messages={messages} username={username} logout={logout} />
      )}
    </main>
  )
}
