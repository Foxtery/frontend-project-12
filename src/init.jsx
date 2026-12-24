import '@mantine/core/styles/default-css-variables.css'
import '@mantine/core/styles/global.css'
import '@mantine/core/styles/UnstyledButton.css'
import '@mantine/core/styles/CloseButton.css'
import '@mantine/core/styles/Notification.css'
import '@mantine/notifications/styles.css'
import { MantineProvider } from '@mantine/core'
import ToastProvider from './components/ToastProvider.jsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import resources from './locales/index.js'
import { StoresContext } from './stores/context.js'
import { createAuthStore } from './stores/authStore.js'
import { createChatStore } from './stores/chatStore.js'
import App from './App.jsx'

export default async function init(socket) {
  const stores = {
    authStore: createAuthStore(),
    chatStore: createChatStore(),
  }
  const i18n = createInstance()
  await i18n.init({
    resources,
    lng: 'ru',
    fallbackLng: 'ru',
    interpolation: { escapeValue: false },
  })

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
      <I18nextProvider i18n={i18n}>
        <MantineProvider forceColorScheme="light">
          <ToastProvider socket={socket}>
            <StoresContext.Provider value={stores}>
              <App socket={socket} />
            </StoresContext.Provider>
          </ToastProvider>
        </MantineProvider>
      </I18nextProvider>
    </QueryClientProvider>
  )
}
