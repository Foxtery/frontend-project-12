import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import useLogout from '../hooks/useLogout.js'
import { useAuthStore } from '../stores/authStore.js'

export default function Header() {
  const { t } = useTranslation()
  const username = useAuthStore((state) => state.username)
  const logout = useLogout()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="chat-header">
      <title>{t('common.appName')}</title>
      <Link to="/">{t('common.appName')}</Link>
      {username && (
        <>
          <span>{username}</span>
          <button type="button" onClick={handleLogout}>{t('auth.logout')}</button>
        </>
      )}
    </header>
  )
}
