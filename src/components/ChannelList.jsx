import { useChatStore } from '../stores/chatStore.js'

export default function ChannelList({ channels, activeId }) {
  const setCurrentChannel = useChatStore((state) => state.setCurrentChannel)

  return (
    <aside className="channels">
      <h2>Каналы</h2>
      <ul>
        {channels.map(({ id, name }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={id === activeId}
              onClick={() => setCurrentChannel(id)}
            >
              # {name}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
