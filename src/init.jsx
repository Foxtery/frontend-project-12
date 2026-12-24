import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'

export default async function init(socket) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        networkMode: 'always',
        retry: (count, error) => count < 1 && (!error.status || error.status >= 500),
      },
    },
  })

  return (
    <QueryClientProvider client={queryClient}>
      <App socket={socket} />
    </QueryClientProvider>
  )
}
