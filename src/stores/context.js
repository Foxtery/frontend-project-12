import { createContext, useContext } from 'react'

export const StoresContext = createContext(null)

export function useStores() {
  const stores = useContext(StoresContext)
  if (!stores) throw new Error('Missing StoresContext provider')
  return stores
}
