import useToast from '../hooks/useToast.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useId, useRef } from 'react'
import { hasLength, isNotEmpty, matchesField, useForm } from '@mantine/form'
import { Link, useNavigate } from 'react-router'
import { requestLogin, requestSignup } from '../api/auth.js'
import { useAuthStore } from '../stores/authStore.js'

const required = isNotEmpty('validation.required')
const usernameLength = hasLength({ min: 3, max: 20 }, 'validation.nameLength')
const passwordLength = hasLength({ min: 6 }, 'validation.passwordLength')
const matchesPassword = matchesField('password', 'validation.passwordMismatch')

const signupRules = {
  username: (value) => required(value) ?? usernameLength(value),
  password: (value) => required(value) ?? passwordLength(value),
  confirmation: (value, values) => required(value) ?? matchesPassword(value, values),
}

const errorMessages = {
  INVALID_CREDENTIALS: 'auth.invalid',
  USERNAME_TAKEN: 'auth.taken',
  NETWORK_ERROR: 'auth.network',
}

function AuthField({ form, name, label, autoComplete }) {
  const { t } = useTranslation()
  const id = useId()
  const error = form.errors[name]
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={name === 'username' ? 'text' : 'password'}
        autoComplete={autoComplete}
        autoFocus={name === 'username'}
        required
        readOnly={form.submitting}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id + '-error' : undefined}
        {...form.getInputProps(name, { withError: false })}
      />
      {error && <p id={id + '-error'} role="alert">{t(error)}</p>}
    </>
  )
}

export default function AuthPage({ signup = false }) {
  const { t } = useTranslation()
  const notify = useToast()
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
      if (error.message === 'NETWORK_ERROR') notify('auth.network', error)
      const fallback = signup ? 'auth.signupError' : 'auth.loginError'
      const field = error.message === 'USERNAME_TAKEN' ? 'username' : 'request'
      form.setFieldError(field, errorMessages[error.message] ?? fallback)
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
      <h1>{signup ? t('auth.registration') : t('auth.login')}</h1>
      <form noValidate onSubmit={handleSubmit}>
        <AuthField form={form} name="username" label={signup ? t('auth.username') : t('auth.nickname')} autoComplete="username" />
        <AuthField form={form} name="password" label={t('auth.password')} autoComplete={signup ? 'new-password' : 'current-password'} />
        {signup && (
          <AuthField form={form} name="confirmation" label={t('auth.confirmation')} autoComplete="new-password" />
        )}
        {form.errors.request && <p role="alert">{t(form.errors.request)}</p>}
        <button type="submit" disabled={form.submitting}>{signup ? t('auth.register') : t('auth.login')}</button>
      </form>
      {signup ? <Link to="/login">{t('auth.login')}</Link> : <Link to="/signup">{t('auth.registration')}</Link>}
    </main>
  )
}
