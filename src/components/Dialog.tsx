import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './Dialog.css'

/** Elements that can receive keyboard focus inside the dialog. */
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), ' +
  'input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export interface DialogProps {
  /** Whether the dialog is open. */
  open: boolean
  /** Called when the dialog requests to close (ESC, overlay click, close button). */
  onClose: () => void
  /** Accessible title, rendered as the dialog heading. */
  title: string
  /** Optional accessible description, rendered under the heading. */
  description?: string
  /** When true, clicking the overlay (outside the dialog) closes it. Default: false. */
  closeOnOverlayClick?: boolean
  children: ReactNode
}

/**
 * Accessible modal dialog implementing the WAI-ARIA dialog pattern.
 *
 * - Rendered in a portal so it is not trapped by ancestor stacking contexts.
 * - `role="dialog"` with `aria-modal="true"`, labelled by its heading and
 *   described by its description when provided.
 * - Locks body scroll while open and returns focus to the element that
 *   triggered it when it closes.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  closeOnOverlayClick = false,
  children,
}: DialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  // Keep the latest onClose in a ref so the effect below does not re-run
  // when the parent passes a new inline callback on every render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return

    const dialog = dialogRef.current
    if (!dialog) return

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null

    // Move focus into the dialog: first focusable element, else the dialog itself.
    const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    if (focusable.length > 0) {
      focusable[0].focus()
    } else {
      dialog.focus()
    }

    // Lock body scroll while the dialog is open.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return

      // Trap Tab focus inside the dialog.
      const elements = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (elements.length === 0) {
        event.preventDefault()
        return
      }
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      // Return focus to the element that opened the dialog.
      previouslyFocusedRef.current?.focus()
    }
  }, [open])

  if (!open) return null

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (closeOnOverlayClick && event.target === event.currentTarget) {
      onClose()
    }
  }

  return createPortal(
    <div className="dialog-overlay" onClick={handleOverlayClick}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="dialog"
      >
        <div className="dialog-header">
          <h2 id={titleId} className="dialog-title">
            {title}
          </h2>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {description ? (
          <p id={descriptionId} className="dialog-description">
            {description}
          </p>
        ) : null}
        <div className="dialog-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
