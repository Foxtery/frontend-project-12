import { useLayoutEffect, useRef } from 'react'
import { useChatStore } from '../stores/chatStore.js'
import ChannelMenu from './ChannelMenu.jsx'

export default function ChannelList({ channels, activeId }) {
  const setCurrentChannel = useChatStore((state) => state.setCurrentChannel)
  const openModal = useChatStore((state) => state.openModal)
  const activeRow = useRef(null)
  const focusedRow = useRef(null)
  const activeName = channels.find(({ id }) => id === activeId)?.name

  useLayoutEffect(() => {
    activeRow.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeId, activeName])

  useLayoutEffect(() => {
    // Диалог может закрыться раньше, чем из списка исчезнет его кнопка.
    if (focusedRow.current && !focusedRow.current.isConnected) {
      focusedRow.current = null
      if (document.activeElement === document.body) {
        activeRow.current?.querySelector('.channel-name')?.focus()
      }
    }
  }, [channels])

  return (
    <aside className="channels">
      <header>
        <h2>Каналы</h2>
        <button type="button" className="add-channel" aria-label="Добавить канал" onClick={() => openModal('create')}>
          +
        </button>
      </header>
      <ul>
        {channels.map(({ id, name, removable }) => (
          <li
            key={id}
            ref={id === activeId ? activeRow : null}
            className={id === activeId ? 'active' : ''}
            onFocus={(event) => { focusedRow.current = event.currentTarget }}
          >
            <button
              type="button"
              className="channel-name"
              aria-pressed={id === activeId}
              onClick={() => setCurrentChannel(id)}
            >
              # {name}
            </button>
            {removable === true && <ChannelMenu channelId={id} />}
          </li>
        ))}
      </ul>
    </aside>
  )
}
