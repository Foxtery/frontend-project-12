export default function MessageList({ messages }) {
  if (messages.length === 0) {
    return <p className="chat-status">Сообщений пока нет</p>
  }

  return (
    <ol className="messages" aria-label="Сообщения" tabIndex={0}>
      {messages.map(({ id, username, body }) => (
        <li key={id}>
          <strong>{username}</strong>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  )
}
