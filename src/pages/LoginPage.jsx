import { useForm } from '@mantine/form'

export default function LoginPage() {
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  return (
    <main>
      <h1>Войти</h1>
      <form onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="username">Ваш ник</label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          {...form.getInputProps('username')}
        />
        <label htmlFor="password">Пароль</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          {...form.getInputProps('password')}
        />
        <button type="submit">Войти</button>
      </form>
    </main>
  )
}
