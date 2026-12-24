import { useForm } from '@mantine/form'

export default function MessageForm() {
  const form = useForm({ initialValues: { body: '' } })

  return (
    <form className="message-form" onSubmit={(event) => event.preventDefault()}>
      <input
        type="text"
        name="body"
        aria-label="Новое сообщение"
        placeholder="Введите сообщение..."
        {...form.getInputProps('body')}
      />
      <button type="submit" disabled>Отправить</button>
    </form>
  )
}
