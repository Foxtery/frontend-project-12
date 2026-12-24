import { useEffect, useRef } from 'react'
import { hasLength, isNotEmpty, matchesField, useForm } from '@mantine/form'
import { Link, useNavigate } from 'react-router'
import { requestLogin, requestSignup } from '../api/auth.js'
import { useAuthStore } from '../stores/authStore.js'

const required = isNotEmpty('Обязательное поле')
const usernameLength = hasLength({ min: 3, max: 20 }, 'От 3 до 20 символов')
const passwordLength = hasLength({ min: 6 }, 'Не менее 6 символов')
const matchesPassword = matchesField('password', 'Пароли должны совпадать')

const signupRules = {
  username: (value) => required(value) ?? usernameLength(value),
  password: (value) => required(value) ?? passwordLength(value),
  confirmation: (value, values) => required(value) ?? matchesPassword(value, values),
}

const errorMessages = {
  INVALID_CREDENTIALS: 'Неверные имя пользователя или пароль',
  USERNAME_TAKEN: 'Такой пользователь уже существует',
  NETWORK_ERROR: 'Ошибка соединения',
}

function AuthField({ form, name, label, autoComplete }) {
  const error = form.errors[name]
  return (
    <>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={name === 'username' ? 'text' : 'password'}
        autoComplete={autoComplete}
        autoFocus={name === 'username'}
        required
        readOnly={form.submitting}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? name + '-error' : undefined}
        {...form.getInputProps(name, { withError: false })}
      />
      {error && <p id={name + '-error'} role="alert">{error}</p>}
    </>
  )
}

export default function AuthPage({ signup = false }) {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const pending = useRef(null)
  const form = useForm({
    initialValues: { username: '', password: '', confirmation: '' },
    validate: signup ? signupRules : undefined,
  })

  useEffect(() => () => pending.current?.abort(), [])

  async function submit({ username, password }) {
    const controller = new AbortController()
    pending.current = controller
    try {
      const request = signup ? requestSignup : requestLogin
      const user = await request({ username: signup ? username.trim() : username, password }, controller.signal)
      if (controller.signal.aborted) return
      login(user)
      navigate('/', { replace: true })
    } catch (error) {
      if (controller.signal.aborted) return
      const fallback = signup ? 'Не удалось зарегистрироваться' : 'Не удалось выполнить вход'
      const field = error.message === 'USERNAME_TAKEN' ? 'username' : 'request'
      form.setFieldError(field, errorMessages[error.message] ?? fallback + '. Попробуйте позже')
    } finally {
      pending.current = null
    }
  }

  function handleSubmit(event) {
    if (pending.current) return event.preventDefault()
    form.onSubmit(submit)(event)
  }

  return (
    <main className="card">
      <h1>{signup ? 'Регистрация' : 'Войти'}</h1>
      <form noValidate onSubmit={handleSubmit}>
        <AuthField form={form} name="username" label={signup ? 'Имя пользователя' : 'Ваш ник'} autoComplete="username" />
        <AuthField form={form} name="password" label="Пароль" autoComplete={signup ? 'new-password' : 'current-password'} />
        {signup && (
          <AuthField form={form} name="confirmation" label="Подтверждение пароля" autoComplete="new-password" />
        )}
        {form.errors.request && <p role="alert">{form.errors.request}</p>}
        <button type="submit" disabled={form.submitting}>{signup ? 'Зарегистрироваться' : 'Войти'}</button>
      </form>
      {signup ? <Link to="/login">Войти</Link> : <Link to="/signup">Регистрация</Link>}
    </main>
  )
}
