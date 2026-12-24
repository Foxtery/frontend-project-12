import { useCallback, useEffect, useRef, useState } from 'react'
import { createNotificationsStore, Notifications, notifications } from '@mantine/notifications'
import { useTranslation } from 'react-i18next'
import { ToastContext } from '../hooks/useToast.js'

export default function ToastProvider({ socket, children }) {
  const { t } = useTranslation()
  const [store] = useState(createNotificationsStore)
  const portalRef = useRef(null)
  const disconnected = useRef(false)

  const notify = useCallback((key, error) => {
    if (error?.name === 'AbortError' || error?.status === 401 || error?.status === 409) return

    const network = key === 'auth.network' || error instanceof TypeError
      || error?.name === 'TimeoutError' || error?.message === 'OFFLINE'
      || error?.message === 'NETWORK_ERROR'
    if (network && disconnected.current) return

    const isError = Boolean(error) || network
    const messageKey = network ? 'auth.network' : key
    notifications.show({
      id: isError ? messageKey : undefined,
      color: isError ? 'red' : 'green',
      message: t(messageKey),
      closeButtonProps: { 'aria-label': t('common.closeNotification') },
    }, store)
  }, [store, t])

  useEffect(() => {
    function lost() {
      notify('auth.network')
      disconnected.current = true
    }

    function restored() {
      if (!disconnected.current) return
      disconnected.current = false
      notifications.hide('auth.network', store)
    }

    if (!navigator.onLine) lost()
    window.addEventListener('offline', lost)
    window.addEventListener('online', restored)
    socket.on('disconnect', lost)
    socket.on('connect_error', lost)
    socket.on('connect', restored)
    return () => {
      window.removeEventListener('offline', lost)
      window.removeEventListener('online', restored)
      socket.off('disconnect', lost)
      socket.off('connect_error', lost)
      socket.off('connect', restored)
    }
  }, [notify, socket, store])

  return (
    <ToastContext.Provider value={{ notify, portalRef }}>
      <Notifications
        store={store}
        position="top-right"
        autoClose={4000}
        limit={3}
        portalProps={{ ref: portalRef, reuseTargetNode: false }}
      />
      {children}
    </ToastContext.Provider>
  )
}
