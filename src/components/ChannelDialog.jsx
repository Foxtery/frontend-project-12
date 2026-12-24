import { useStores } from '../stores/context.js'
import { cleanText } from '../profanity.js'
import useToast, { useToastPortal } from '../hooks/useToast.js'
import { useTranslation } from 'react-i18next'
import { useId, useLayoutEffect, useRef } from 'react'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeChannel } from '../api/chat.js'
import { applyChannelChange, channelsKey, hasChannel } from '../channelCache.js'
import { useAuthStore } from '../stores/authStore.js'
import { useChatStore } from '../stores/chatStore.js'

const titles = {
  create: 'channels.create',
  rename: 'channels.renameTitle',
  remove: 'channels.removeTitle',
}
const successMessages = {
  create: 'channels.created',
  rename: 'channels.renamed',
  remove: 'channels.removed',
}
const checkLength = hasLength({ min: 3, max: 20 }, 'validation.nameLength')

export default function ChannelDialog({ modal, channel, logout, onCreate }) {
  const { authStore, chatStore } = useStores()
  const { t } = useTranslation()
  const notify = useToast()
  const portalRef = useToastPortal()
  const titleId = useId()
  const nameId = useId()
  const errorId = useId()
  const cancelled = useRef(false)
  const { action, channelId } = modal
  const removing = action === 'remove'
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const closeModal = useChatStore((state) => state.closeModal)
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const client = useQueryClient()
  const mutationKey = ['chat', username, 'channel', action, channelId]
  const { mutateAsync, isPending } = useMutation({
    mutationKey,
    mutationFn: (data) => changeChannel(token, data),
    networkMode: 'always',
    retry: false,
    gcTime: 0,
  })

  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        if (removing) return null
        const name = cleanText(value.trim())
        const channels = client.getQueryData(channelsKey(username))
        const duplicate = channels.some((item) => item.id !== channelId && item.name === name)
        return checkLength(name) ?? (duplicate ? 'validation.unique' : null)
      },
    },
  })

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    // Вне нативного модального окна портал недоступен для кликов.
    const portal = portalRef.current
    if (portal) dialog.append(portal)
    dialog.showModal()
    inputRef.current.focus()
    if (!removing) inputRef.current.select()
    return () => {
      if (portal?.isConnected) document.body.append(portal)
      dialog.close()
    }
  }, [removing, portalRef])

  function cancel() {
    cancelled.current = true
    closeModal()
  }

  async function submit({ name }) {
    if (client.isMutating({ mutationKey })) return
    if (action !== 'create' && !channel?.removable) return
    const cleanName = cleanText(name.trim())
    if (action === 'rename' && cleanName === channel.name) {
      closeModal()
      return
    }

    const session = authStore.getState()
    const signal = chatStore.getState().getRequestSignal()
    try {
      const result = await mutateAsync({ action, id: channelId, name: cleanName, signal })
      if (signal.aborted || session !== authStore.getState()) return
      if (!cancelled.current) notify(successMessages[action])
      applyChannelChange(client, chatStore, username, action, result)
      if (chatStore.getState().modal !== modal) return
      if (action === 'create' && hasChannel(client, username, result.id)) {
        onCreate(result.id)
      }
      closeModal()
    } catch (error) {
      if (signal.aborted || session !== authStore.getState()) return
      if (error.status === 401) {
        logout()
        return
      }
      if (cancelled.current) return
      notify('channels.saveError', error)
      form.setFieldError('request', error.message === 'OFFLINE'
        ? 'channels.offline'
        : 'channels.saveError')
    }
  }

  function handleSubmit(event) {
    form.onSubmit(submit)(event)
  }

  return (
    <dialog ref={dialogRef} className="channel-dialog" aria-labelledby={titleId} onCancel={cancel}>
      <h2 id={titleId}>{t(titles[action])}</h2>
      <form onSubmit={handleSubmit}>
        {removing ? <p>{t('channels.confirm')}</p> : (
          <>
            <label htmlFor={nameId}>{t('channels.name')}</label>
            <input
              ref={inputRef}
              id={nameId}
              name="name"
              readOnly={isPending}
              aria-invalid={Boolean(form.errors.name)}
              aria-describedby={form.errors.name ? errorId : undefined}
              {...form.getInputProps('name', { withError: false })}
            />
            {form.errors.name && <p role="alert" id={errorId}>{t(form.errors.name)}</p>}
          </>
        )}
        {form.errors.request && <p role="alert">{t(form.errors.request)}</p>}
        <footer>
          <button type="button" onClick={cancel}>{t('common.cancel')}</button>
          <button
            ref={removing ? inputRef : null}
            className={removing ? 'danger' : undefined}
            type="submit"
            disabled={isPending}
          >
            {removing ? t('common.remove') : t('common.send')}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
