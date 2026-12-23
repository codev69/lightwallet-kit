'use client'

import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { fill } from '../labels'

export function Guide({ onStart, onGetWallet }: { onStart: () => void; onGetWallet: () => void }) {
  const { appLogo, appName, labels, welcome } = useLightWallet()
  const steps: readonly { title: string; text?: string }[] = welcome?.steps ?? [
    { title: labels.stepGet },
    { title: labels.stepChoose },
    { title: labels.stepApprove },
  ]
  const isRow = steps.length <= 3 && steps.every((step) => !step.text)

  return (
    <div className="lwk-guide">
      {appLogo ? (
        <img className="lwk-guide-logo" src={appLogo} alt="" width={60} height={60} draggable={false} />
      ) : (
        <span className="lwk-guide-logo lwk-guide-logo--empty">
          <Icon name="wallet" size={28} />
        </span>
      )}
      <strong className="lwk-guide-title">
        {welcome?.title ?? (appName ? fill(labels.welcomeTo, { app: appName }) : labels.welcome)}
      </strong>
      <p className="lwk-guide-text">{welcome?.text ?? labels.welcomeText}</p>
      <ol className="lwk-steps" data-row={isRow || undefined}>
        {steps.map((step) => (
          <li key={step.title}>
            <span>
              <strong>{step.title}</strong>
              {step.text ? <span>{step.text}</span> : null}
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="lwk-main-btn" onClick={onStart}>
        {labels.getStarted}
      </button>
      <button type="button" className="lwk-text-btn" onClick={onGetWallet}>
        {labels.noWalletYet}
      </button>
    </div>
  )
}
