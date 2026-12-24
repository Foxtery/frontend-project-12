import { Link, useNavigate } from 'react-router'
import useLogout from '../hooks/useLogout.js'
import { useAuthStore } from '../stores/authStore.js'

export default function Header() {
  const username = useAuthStore((state) => state.username)
  const logout = useLogout()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="chat-header">
      <Link to="/">Hexlet Chat</Link>
      {username && (
        <>
          <span>{username}</span>
          <button type="button" onClick={handleLogout}>Выйти</button>
        </>
      )}
    </header>
  )
}
