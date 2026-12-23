import bnb from './chains/bnb.svg'
import ethereum from './chains/ethereum.svg'
import polygon from './chains/polygon.svg'
import alert from './ui/alert.svg'
import back from './ui/back.svg'
import check from './ui/check.svg'
import chevron from './ui/chevron.svg'
import close from './ui/close.svg'
import copy from './ui/copy.svg'
import external from './ui/external.svg'
import help from './ui/help.svg'
import logout from './ui/logout.svg'
import moon from './ui/moon.svg'
import qr from './ui/qr.svg'
import refresh from './ui/refresh.svg'
import sun from './ui/sun.svg'
import wallet from './ui/wallet.svg'
import binance from './wallets/binance.svg'
import coinbase from './wallets/coinbase.svg'
import metamask from './wallets/metamask.svg'
import okx from './wallets/okx.svg'
import tokenpocket from './wallets/tokenpocket.svg'
import trust from './wallets/trust.svg'

export const WALLET_ICONS = { binance, coinbase, metamask, okx, tokenpocket, trust }

export const CHAIN_ICONS: Record<number, string> = {
  1: ethereum,
  56: bnb,
  97: bnb,
  137: polygon,
  204: bnb,
  17000: ethereum,
  80002: polygon,
  11155111: ethereum,
}

export const UI_ICONS = {
  alert,
  back,
  check,
  chevron,
  close,
  copy,
  external,
  help,
  logout,
  moon,
  qr,
  refresh,
  sun,
  wallet,
}
