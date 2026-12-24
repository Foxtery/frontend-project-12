import { useTranslation } from 'react-i18next'
import { useId, useRef } from 'react'
import { useChatStore } from '../stores/chatStore.js'

export default function ChannelMenu({ channelId }) {
  const { t } = useTranslation()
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
        aria-label={t('channels.manage')}
        popoverTarget={menuId}
      >
        {t('channels.menuIcon')}
      </button>
      <div id={menuId} ref={menu} className="channel-menu" popover="auto">
        <button type="button" onClick={() => choose('rename')}>{t('channels.rename')}</button>
        <button type="button" className="danger" onClick={() => choose('remove')}>{t('common.remove')}</button>
      </div>
    </>
  )
}
