import { useCallback, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Dialog } from './components/Dialog'
import './App.css'

function App() {
  const [subscribeOpen, setSubscribeOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [status, setStatus] = useState('No action taken yet.')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  // Focus the safe action first in the delete confirm, not the destructive one.
  const keepAccountRef = useRef<HTMLButtonElement>(null)

  const closeSubscribe = useCallback(() => setSubscribeOpen(false), [])
  const closeConfirm = useCallback(() => setConfirmOpen(false), [])

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault()
    setStatus(`Subscribed ${name} (${email}). Welcome aboard!`)
    setSubscribeOpen(false)
  }

  const handleDelete = () => {
    setStatus('Account deletion confirmed (demo only — nothing was deleted).')
    setConfirmOpen(false)
  }

  return (
    <main className="demo">
      <h1>Accessible Dialog</h1>
      <p>
        A small React + TypeScript dialog implementing the{' '}
        <a href="https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/">
          WAI-ARIA modal dialog pattern
        </a>
        : focus trap, ESC to close, focus returned to the trigger, and body
        scroll lock.
      </p>

      <div className="demo-actions">
        <button type="button" onClick={() => setSubscribeOpen(true)}>
          Subscribe
        </button>
        <button type="button" onClick={() => setConfirmOpen(true)}>
          Delete account
        </button>
      </div>

      <p className="demo-status" aria-live="polite">
        {status}
      </p>

      <h2>Try it</h2>
      <ul>
        <li>
          Press <kbd>Tab</kbd> inside the dialog — focus cycles within it and
          never escapes to the page behind.
        </li>
        <li>
          Press <kbd>Esc</kbd> to close, and notice focus returns to the
          button that opened the dialog.
        </li>
        <li>
          The Subscribe dialog only closes via its buttons or <kbd>Esc</kbd>.
          The Delete dialog also closes when you click the overlay.
        </li>
      </ul>

      <Dialog
        open={subscribeOpen}
        onClose={closeSubscribe}
        title="Subscribe to the newsletter"
        description="One email a month. No spam, unsubscribe anytime."
      >
        <form onSubmit={handleSubscribe}>
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <div className="dialog-actions">
            <button type="button" onClick={closeSubscribe}>
              Cancel
            </button>
            <button type="submit">Subscribe</button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={confirmOpen}
        onClose={closeConfirm}
        title="Delete your account?"
        description="This permanently deletes your account and all of its data. This action cannot be undone."
        alert
        size="sm"
        closeOnOverlayClick
        initialFocus={keepAccountRef}
      >
        <div className="dialog-actions">
          <button type="button" ref={keepAccountRef} onClick={closeConfirm}>
            Keep my account
          </button>
          <button type="button" onClick={handleDelete}>
            Delete account
          </button>
        </div>
      </Dialog>
    </main>
  )
}

export default App
