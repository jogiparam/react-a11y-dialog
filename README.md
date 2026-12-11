# react-a11y-dialog

A small, production-quality accessible modal dialog for React + TypeScript,
built on the [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Features

- `role="dialog"` with `aria-modal="true"`, labelled by its heading and
  described by its description
- Focus trap: `Tab` / `Shift+Tab` cycle within the dialog and never escape to
  the page behind it
- `Esc` closes the dialog
- Focus moves into the dialog on open and returns to the trigger on close
- Body scroll is locked while the dialog is open
- Rendered via a React portal, so it is not trapped by ancestor stacking
  contexts
- Optional overlay click to close (`closeOnOverlayClick`)
- `alert` renders `role="alertdialog"` for confirmations that need an
  immediate response
- Three widths via the `size` prop: `sm`, `md` (default), `lg`

## Usage

```tsx
import { useState } from 'react'
import { Dialog } from './components/Dialog'

function Subscribe() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Subscribe
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Subscribe to the newsletter"
        description="One email a month. No spam, unsubscribe anytime."
        closeOnOverlayClick
      >
        <form>
          <label>
            Email
            <input type="email" required />
          </label>
          <div className="dialog-actions">
            <button type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit">Subscribe</button>
          </div>
        </form>
      </Dialog>
    </>
  )
}
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Whether the dialog is open |
| `onClose` | `() => void` | — | Called when the dialog requests to close |
| `title` | `string` | — | Accessible title, rendered as the dialog heading |
| `description` | `string` | — | Accessible description, rendered under the heading |
| `closeOnOverlayClick` | `boolean` | `false` | Close when the overlay (outside the dialog) is clicked |
| `closeOnEscape` | `boolean` | `true` | Close when Escape is pressed; set `false` to block dismissal |
| `showCloseButton` | `boolean` | `true` | Show the × button in the header; hide it to close only via dialog actions |
| `className` | `string` | — | Extra class names on the dialog element, for custom styling |
| `alert` | `boolean` | `false` | Use `role="alertdialog"` for confirmations needing an immediate response |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Dialog width: 20rem / 28rem / 40rem max-width |
| `initialFocus` | `RefObject<HTMLElement \| null>` | — | Element to focus on open; falls back to the first focusable element |
| `children` | `ReactNode` | — | Dialog content |

## Accessibility notes

- The dialog focuses its first focusable element on open (or itself, if it
  has none) and restores focus to the element that opened it on close, so
  keyboard and screen-reader users never lose their place. Pass
  `initialFocus` with a ref to focus a specific element instead, for example
  the least destructive action in a confirm dialog.
- The `Esc` handler and focus trap are wired to the document while the dialog
  is open and removed on cleanup. A `focusin` guard also pulls focus back
  inside if it escapes programmatically (for example, via browser autofill).
- Use `alert` for destructive confirmations: screen readers announce an
  `alertdialog` as needing an immediate response, and the description should
  spell out the consequence.
- The close button has an `aria-label="Close dialog"`. If you render your own
  actions inside, keep at least one visible way to dismiss the dialog besides
  `Esc`.
- `closeOnOverlayClick` is opt-in on purpose: destructive confirmations
  should require an explicit choice.

## Development

```bash
npm install     # install dependencies
npm run dev     # start the Vite dev server (demo app)
npm run build   # type-check and build for production
npm test        # run the Vitest suite
npm run lint    # run oxlint
```

## Tech

React 19 · TypeScript · Vite · Vitest + React Testing Library · oxlint
