import { useEffect, useId, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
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
  /**
   * When true, the dialog uses role="alertdialog" instead of role="dialog".
   * Use it for confirmations that need an immediate response, such as
   * destructive actions. Default: false.
   */
  alert?: boolean
  /** When true, clicking the overlay (outside the dialog) closes it. Default: false. */
  closeOnOverlayClick?: boolean
  /**
   * When true, pressing Escape closes the dialog. Set it to false for
   * dialogs that must not be dismissed accidentally, for example while a
   * save is in progress. Default: true.
   */
  closeOnEscape?: boolean
  /**
   * When true, the × button in the header is rendered. Set it to false
   * when the dialog should only close through its own actions. Default:
   * true.
   */
  showCloseButton?: boolean
  /** Extra class names applied to the dialog element, for custom styling. */
  className?: string
  /**
   * Element to focus when the dialog opens, for example the least
   * destructive action in a confirm dialog. When the ref is empty or
   * points outside the dialog, the first focusable element gets focus.
   */
  initialFocus?: RefObject<HTMLElement | null>
  /** Dialog width: sm (20rem), md (28rem, default), or lg (40rem). */
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

/**
 * Accessible modal dialog implementing the WAI-ARIA dialog pattern.
 *
 * - Rendered in a portal so it is not trapped by ancestor stacking contexts.
 * - `role="dialog"` with `aria-modal="true"`, labelled by its heading and
 *   described by its description when provided. Pass `alert` for
 *   `role="alertdialog"` on confirmations that need an immediate response.
 * - Locks body scroll while open and returns focus to the element that
 *   triggered it when it closes.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  alert = false,
  closeOnOverlayClick = false,
  closeOnEscape = true,
  showCloseButton = true,
  className,
  initialFocus,
  size = 'md',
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

    // Move focus into the dialog: the requested initial element when it is
    // inside the dialog, else the first focusable element, else the dialog.
    const requested = initialFocus?.current ?? null
    const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    if (requested && dialog.contains(requested)) {
      requested.focus()
    } else if (focusable.length > 0) {
      focusable[0].focus()
    } else {
      dialog.focus()
    }

    // Lock body scroll while the dialog is open.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!closeOnEscape) return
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

    // Tab trapping handles keyboard focus, but focus can still leave the
    // dialog programmatically (or via browser autofill). Pull it back in
    // whenever focus lands on an element outside the dialog.
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null
      if (target && !dialog.contains(target)) {
        const elements = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        )
        if (elements.length > 0) {
          elements[0].focus()
        } else {
          dialog.focus()
        }
      }
    }
    document.addEventListener('focusin', handleFocusIn)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
      document.body.style.overflow = previousOverflow
      // Return focus to the element that opened the dialog.
      previouslyFocusedRef.current?.focus()
    }
  }, [open, closeOnEscape, initialFocus])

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
        role={alert ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={['dialog', `dialog--${size}`, className].filter(Boolean).join(' ')}
      >
        <div className="dialog-header">
          <h2 id={titleId} className="dialog-title">
            {title}
          </h2>
          {showCloseButton ? (
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              onClick={onClose}
            >
              ×
            </button>
          ) : null}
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
