import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './Dialog.css'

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
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null

    // Lock body scroll while the dialog is open.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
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
