'use client'

import { useEffect, useRef, useState } from 'react'
import { useConnect, useSwitchChain, type Connector } from 'wagmi'
import { useLightWallet } from '../context'
import { switchRequest } from '../rpc'
import { errorMessage } from '../utils'
import type { WalletChoice } from './useWalletChoices'

const SUCCESS_DURATION = 650

export interface ConnectAttempt {
  wallet: WalletChoice
  phase: 'waiting' | 'switching' | 'done' | 'failed'
  error: string | null
  uri: string | null
}

export function useConnectFlow() {
  const { chains, close, defaultChainId, labels, report } = useLightWallet()
  const { connectAsync } = useConnect()
  const { switchChainAsync } = useSwitchChain()
  const [attempt, setAttempt] = useState<ConnectAttempt | null>(null)
  const [switchingTo, setSwitchingTo] = useState<number | null>(null)
  const attemptId = useRef(0)
  const isBusy = useRef(false)
  const isSwitching = useRef(false)

  const cancel = () => {
    attemptId.current += 1
    isBusy.current = false
    setAttempt(null)
  }

  useEffect(
    () => () => {
      attemptId.current += 1
    },
    [],
  )

  async function switchNetwork(chainId: number, connector?: Connector): Promise<boolean> {
    if (isSwitching.current) return false
    isSwitching.current = true
    setSwitchingTo(chainId)
    try {
      await switchChainAsync({ ...switchRequest(chainId), connector })
      return true
    } catch (error) {
      report(errorMessage(error, labels), error)
      return false
    } finally {
      isSwitching.current = false
      setSwitchingTo(null)
    }
  }

  async function connect(wallet: WalletChoice): Promise<void> {
    if (isBusy.current) return
    isBusy.current = true
    attemptId.current += 1
    const id = attemptId.current
    const isCurrent = () => attemptId.current === id
    const update = (patch: Partial<ConnectAttempt>) => {
      if (isCurrent()) setAttempt((current) => current && { ...current, ...patch })
    }
    const onMessage = ({ type, data }: { type: string; data?: unknown }) => {
      if (type === 'display_uri' && typeof data === 'string') update({ uri: data })
    }

    const { connector } = wallet
    setAttempt({ wallet, phase: 'waiting', error: null, uri: null })
    connector.emitter.on('message', onMessage)
    try {
      const { chainId } = await connectAsync({ connector })
      if (!chains.some((chain) => chain.id === chainId)) {
        update({ phase: 'switching', uri: null })
        if (!(await switchNetwork(defaultChainId, connector))) {
          if (isCurrent()) cancel()
          return
        }
      }
      update({ phase: 'done', uri: null })
      setTimeout(() => {
        if (isCurrent()) close()
      }, SUCCESS_DURATION)
    } catch (error) {
      if ((error as Error | undefined)?.name === 'ConnectorAlreadyConnectedError') {
        if (isCurrent()) cancel()
        return
      }
      const message = errorMessage(error, labels)
      update({ phase: 'failed', error: message, uri: null })
      report(message, error)
    } finally {
      connector.emitter.off('message', onMessage)
      if (isCurrent()) isBusy.current = false
    }
  }

  return { attempt, connect, cancel, switchingTo, switchNetwork }
}
