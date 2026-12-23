'use client'

import { createContext, useContext } from 'react'
import type { LightWalletContextValue } from './types'

export const LightWalletContext = /* @__PURE__ */ createContext<LightWalletContextValue | null>(null)

export function useLightWallet(): LightWalletContextValue {
  const context = useContext(LightWalletContext)
  if (!context) throw new Error('lightwallet-kit: wrap your app in <LightWalletProvider>.')
  return context
}
