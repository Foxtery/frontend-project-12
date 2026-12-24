import { useForm } from '@mantine/form'
import { useNavigate } from 'react-router'
import { requestLogin } from '../api/auth.js'
import { useAuthStore } from '../stores/authStore.js'

const errorMessages = {
  INVALID_CREDENTIALS: 'Неверные имя пользователя или пароль',
  NETWORK_ERROR: 'Ошибка соединения',
}

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  const handleSubmit = form.onSubmit(async (values) => {
    form.clearErrors()
    try {
      const user = await requestLogin(values)
      login(user)
      navigate('/', { replace: true })
    } catch (error) {
      const message = errorMessages[error.message] ?? 'Не удалось выполнить вход. Попробуйте позже'
      form.setFieldError('login', message)
    }
  })

  return (
    <main className="card">
      <h1>Войти</h1>
      <form onSubmit={form.submitting ? (event) => event.preventDefault() : handleSubmit}>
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
        {form.errors.login && <p role="alert">{form.errors.login}</p>}
        <button type="submit" disabled={form.submitting}>Войти</button>
      </form>
    </main>
  )
}
