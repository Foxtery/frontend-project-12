import { useTranslation } from 'react-i18next'
import { useId, useRef } from 'react'
import { useChatStore } from '../stores/chatStore.js'

export default function ChannelMenu({ channelId }) {
  const { t } = useTranslation()
  const menuId = useId()
  const trigger = useRef(null)
  const menu = useRef(null)
  const openModal = useChatStore((state) => state.openModal)

  function closeMenu() {
    menu.current.hidePopover()
    trigger.current.focus()
  }

  function choose(action) {
    closeMenu()
    openModal(action, channelId)
  }

  function handleTriggerKey(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    if (!menu.current.matches(':popover-open')) trigger.current.click()
    const items = menu.current.children
    items[event.key === 'ArrowUp' ? items.length - 1 : 0].focus()
  }

  function handleMenuKey(event) {
    const items = Array.from(menu.current.children)
    const index = items.indexOf(event.target)
    switch (event.key) {
      case 'ArrowDown':
        items[(index + 1) % items.length].focus()
        break
      case 'ArrowUp':
        items[(index + items.length - 1) % items.length].focus()
        break
      case 'Home':
        items[0].focus()
        break
      case 'End':
        items.at(-1).focus()
        break
      case 'Escape':
        closeMenu()
        break
      case 'Tab':
        closeMenu()
        return
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="channel-actions"
        aria-label={t('channels.manage')}
        aria-haspopup="menu"
        popoverTarget={menuId}
        onKeyDown={handleTriggerKey}
      >
        {t('channels.menuIcon')}
      </button>
      <div
        id={menuId}
        ref={menu}
        className="channel-menu"
        popover="auto"
        role="menu"
        aria-label={t('channels.manage')}
        onToggle={(event) => {
          if (event.newState === 'open' && !menu.current.contains(document.activeElement)) {
            menu.current.firstElementChild.focus()
          }
        }}
        onKeyDown={handleMenuKey}
      >
        <button type="button" role="menuitem" tabIndex={-1} onClick={() => choose('rename')}>
          {t('channels.rename')}
        </button>
        <button type="button" role="menuitem" tabIndex={-1} className="danger" onClick={() => choose('remove')}>
          {t('common.remove')}
        </button>
      </div>
    </>
  )
}
