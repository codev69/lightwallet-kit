# Use the wallet in your code

The hooks work in any component inside the provider. So do all wagmi hooks, such as `useReadContract` and `useWriteContract`.

**`components/WalletPanel.jsx`**

```jsx
'use client'

import { useWalletAccount, useWalletBalance, useWalletModal, useWalletNetwork } from 'lightwallet-kit'

export function WalletPanel() {
  const { open } = useWalletModal()
  const { address, isConnected, wrongNetwork } = useWalletAccount()
  const { displayBalance, refresh } = useWalletBalance()
  const { chain, switchNetwork } = useWalletNetwork()

  if (!isConnected) return <button onClick={() => open()}>Connect</button>
  if (wrongNetwork) return <button onClick={() => switchNetwork().catch(() => undefined)}>Switch network</button>
  return (
    <p>
      {address} on {chain?.name}: {displayBalance} <button onClick={refresh}>Refresh</button>
    </p>
  )
}
```

[Hooks](../reference/hooks.md) lists everything they return.

## Read a contract

Pass `chainId`, so the read works before connecting and while the wallet is on another network.

**`components/TokenBalance.jsx`**

```jsx
'use client'

import { useWalletAccount } from 'lightwallet-kit'
import { erc20Abi, formatUnits, zeroAddress } from 'viem'
import { polygon } from 'viem/chains'
import { useReadContract } from 'wagmi'

export function TokenBalance() {
  const { address, isConnected } = useWalletAccount()
  const { data, isError } = useReadContract({
    address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [address ?? zeroAddress],
    chainId: polygon.id,
    query: { enabled: isConnected },
  })

  if (!isConnected) return null
  if (isError) return <p>Balance unavailable</p>
  return <p>{data === undefined ? 'Loading…' : `${formatUnits(data, 6)} USDC`}</p>
}
```

The `6` is the number of decimals of this token. Many tokens use 18.

## Send a transaction

This button covers every state: not connected, wrong network, waiting for the wallet, waiting for the network, and errors.

**`components/SendTokens.jsx`**

```jsx
'use client'

import { useState } from 'react'
import { errorMessage, useWalletAccount, useWalletBalance, useWalletModal, useWalletNetwork } from 'lightwallet-kit'
import { erc20Abi, parseUnits } from 'viem'
import { polygon } from 'viem/chains'
import { useConfig, useWriteContract } from 'wagmi'
import { waitForTransactionReceipt } from 'wagmi/actions'

export function SendTokens() {
  const config = useConfig()
  const { open } = useWalletModal()
  const { address, chainId } = useWalletAccount()
  const { switchNetwork } = useWalletNetwork()
  const { refresh } = useWalletBalance()
  const { writeContractAsync } = useWriteContract()
  const [isBusy, setIsBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function send() {
    if (!address) return
    setIsBusy(true)
    try {
      if (chainId !== polygon.id) {
        setMessage('Switch network in your wallet')
        await switchNetwork(polygon.id)
      }
      setMessage('Confirm in your wallet')
      const hash = await writeContractAsync({
        address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
        abi: erc20Abi,
        functionName: 'transfer',
        args: [address, parseUnits('1', 6)],
        chainId: polygon.id,
      })
      setMessage('Sending…')
      await waitForTransactionReceipt(config, { hash, chainId: polygon.id })
      setMessage('Done')
      void refresh()
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setIsBusy(false)
    }
  }

  if (!address) return <button onClick={() => open()}>Connect</button>
  return (
    <>
      <button disabled={isBusy} onClick={send}>
        Send 1 USDC
      </button>
      <p role="status">{message}</p>
    </>
  )
}
```

The example sends the token to the visitor's own address, so it is safe to try. The visitor needs USDC and a little POL for the fee. Put your own contract call in its place.

- Always pass `chainId` when you write. If the wallet is on another network, the call fails instead of going to the wrong one.
- `waitForTransactionReceipt` also throws when the transaction was mined but reverted.
- [`errorMessage`](../reference/exports.md#helpers) turns wallet errors into short texts, such as "Request cancelled".

To send the native coin, use `useSendTransaction` in the same way:

```jsx
const { sendTransactionAsync } = useSendTransaction()

const hash = await sendTransactionAsync({ to: receiver, value: parseEther('0.01'), chainId: polygon.id })
```

## Different addresses per network

Keep one address per chain id, and look it up with the wallet's network:

```jsx
const TOKENS = {
  [polygon.id]: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
  [bsc.id]: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
}

const { chain } = useWalletNetwork()
const token = TOKENS[chain?.id ?? polygon.id]
```

In TypeScript, declare it as `Record<number, Address>` with `Address` from `viem`. The same token can have different decimals on each network. USDC has 6 on Polygon and 18 on BNB Smart Chain.

## Sign a message

```jsx
'use client'

import { useWalletAccount } from 'lightwallet-kit'
import { useSignMessage } from 'wagmi'

export function SignButton() {
  const { isConnected } = useWalletAccount()
  const { data: signature, isPending, signMessage } = useSignMessage()
  return (
    <>
      <button disabled={!isConnected || isPending} onClick={() => signMessage({ message: 'Hello from My dApp' })}>
        Sign
      </button>
      {signature ? <p>{signature}</p> : null}
    </>
  )
}
```

**A connected address is not a login.** Anyone can send any address to your server. For user accounts, let the server create a random one-time value, have the visitor sign a message that contains it, and check the signature on the server. viem has the functions for this in [`viem/siwe`](https://viem.sh/docs/siwe/actions/verifySiweMessage).

## Show content only to connected visitors

### JavaScript

**`components/RequireWallet.jsx`**

```jsx
'use client'

import { ConnectButton, useWalletAccount, useWalletNetwork } from 'lightwallet-kit'

export function RequireWallet({ children }) {
  const { isConnected, wrongNetwork } = useWalletAccount()
  const { isSwitching, switchNetwork } = useWalletNetwork()

  if (!isConnected) return <ConnectButton />
  if (wrongNetwork) {
    return (
      <button disabled={isSwitching} onClick={() => switchNetwork().catch(() => undefined)}>
        Switch network
      </button>
    )
  }
  return children
}
```

### TypeScript

**`components/RequireWallet.tsx`**

```tsx
'use client'

import type { ReactNode } from 'react'
import { ConnectButton, useWalletAccount, useWalletNetwork } from 'lightwallet-kit'

export function RequireWallet({ children }: { children: ReactNode }) {
  const { isConnected, wrongNetwork } = useWalletAccount()
  const { isSwitching, switchNetwork } = useWalletNetwork()

  if (!isConnected) return <ConnectButton />
  if (wrongNetwork) {
    return (
      <button disabled={isSwitching} onClick={() => switchNetwork().catch(() => undefined)}>
        Switch network
      </button>
    )
  }
  return children
}
```

```jsx
<RequireWallet>
  <Dashboard />
</RequireWallet>
```

This only hides parts of the page. Private data needs a check on your server.

## Disconnect from your own button

```jsx
'use client'

import { useDisconnect } from 'wagmi'

export function DisconnectButton() {
  const { disconnect } = useDisconnect()
  return <button onClick={() => disconnect()}>Disconnect</button>
}
```

---

Previous: [Connect button](connect-button.md) · [All docs](../README.md) · Next: [Wallets](wallets.md)
