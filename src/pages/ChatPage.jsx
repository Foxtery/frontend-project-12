import { useAuthStore } from '../stores/authStore.js'

export default function ChatPage() {
  const username = useAuthStore((state) => state.username)
  const logout = useAuthStore((state) => state.logout)

  return (
    <main>
      <h1>Hexlet Chat</h1>
      <p>{username}</p>
      <button type="button" onClick={logout}>Выйти</button>
    </main>
  )
}
