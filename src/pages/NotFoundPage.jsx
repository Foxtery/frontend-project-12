import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <main className="card">
      <p>404</p>
      <h1>Страница не найдена</h1>
      <Link to="/">На главную</Link>
    </main>
  )
}
