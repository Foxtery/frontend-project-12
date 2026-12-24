import { useTranslation } from 'react-i18next'
import { useLayoutEffect, useRef } from 'react'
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
const checkLength = hasLength({ min: 3, max: 20 }, 'validation.nameLength')

export default function ChannelDialog({ modal, channel, logout, onCreate }) {
  const { t } = useTranslation()
  const { action, channelId } = modal
  const removing = action === 'remove'
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const closeModal = useChatStore((state) => state.closeModal)
  const username = useAuthStore((state) => state.username)
  const client = useQueryClient()
  const mutationKey = ['chat', username, 'channel', action, channelId]
  const { mutateAsync, isPending } = useMutation({
    mutationKey,
    mutationFn: (data) => changeChannel(useAuthStore.getState().token, data),
    networkMode: 'always',
    retry: false,
    gcTime: 0,
  })

  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        if (removing) return null
        const name = value.trim()
        const channels = client.getQueryData(channelsKey(username))
        const duplicate = channels.some((item) => item.id !== channelId && item.name === name)
        return checkLength(name) ?? (duplicate ? 'validation.unique' : null)
      },
    },
  })

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    inputRef.current.focus()
    if (!removing) inputRef.current.select()
    return () => dialog.close()
  }, [removing])

  const handleSubmit = form.onSubmit(async ({ name }) => {
    if (client.isMutating({ mutationKey })) return
    if (action !== 'create' && !channel?.removable) return
    if (action === 'rename' && name.trim() === channel.name) {
      closeModal()
      return
    }

    const session = useAuthStore.getState()
    try {
      const result = await mutateAsync({ action, id: channelId, name: name.trim() })
      if (session !== useAuthStore.getState()) return
      applyChannelChange(client, username, action, result)
      if (useChatStore.getState().modal !== modal) return
      if (action === 'create' && hasChannel(client, username, result.id)) {
        onCreate(result.id)
      }
      closeModal()
    } catch (error) {
      if (session !== useAuthStore.getState()) return
      if (error.status === 401) {
        logout()
        return
      }
      form.setFieldError('request', error.message === 'OFFLINE'
        ? 'channels.offline'
        : 'channels.saveError')
    }
  })

  return (
    <dialog ref={dialogRef} className="channel-dialog" aria-labelledby="dialog-title" onCancel={closeModal}>
      <h2 id="dialog-title">{t(titles[action])}</h2>
      <form onSubmit={handleSubmit}>
        {removing ? <p>{t('channels.confirm')}</p> : (
          <>
            <label htmlFor="channel-name">{t('channels.name')}</label>
            <input
              ref={inputRef}
              id="channel-name"
              name="name"
              readOnly={isPending}
              aria-invalid={Boolean(form.errors.name)}
              aria-describedby={form.errors.name ? 'name-error' : undefined}
              {...form.getInputProps('name', { withError: false })}
            />
            {form.errors.name && <p role="alert" id="name-error">{t(form.errors.name)}</p>}
          </>
        )}
        {form.errors.request && <p role="alert">{t(form.errors.request)}</p>}
        <footer>
          <button type="button" onClick={closeModal}>{t('common.cancel')}</button>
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
