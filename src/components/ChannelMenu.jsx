import { useId, useRef } from 'react'
import { useChatStore } from '../stores/chatStore.js'

export default function ChannelMenu({ channelId }) {
  const menuId = useId()
  const trigger = useRef(null)
  const menu = useRef(null)
  const openModal = useChatStore((state) => state.openModal)

  function choose(action) {
    menu.current.hidePopover()
    trigger.current.focus()
    openModal(action, channelId)
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="channel-actions"
        aria-label="Управление каналом"
        popoverTarget={menuId}
      >
        ⋯
      </button>
      <div id={menuId} ref={menu} className="channel-menu" popover="auto">
        <button type="button" onClick={() => choose('rename')}>Переименовать</button>
        <button type="button" className="danger" onClick={() => choose('remove')}>Удалить</button>
      </div>
    </>
  )
}
