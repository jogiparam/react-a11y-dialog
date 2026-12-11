import { useRef, useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Dialog } from './Dialog'

function Harness({ closeOnOverlayClick = false }: { closeOnOverlayClick?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <a href="https://example.com">Outside link</a>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Test dialog"
        description="A test description."
        closeOnOverlayClick={closeOnOverlayClick}
      >
        <label>
          Name
          <input type="text" />
        </label>
        <div className="dialog-actions">
          <button type="button">Cancel</button>
          <button type="submit">Submit</button>
        </div>
      </Dialog>
    </>
  )
}

describe('Dialog', () => {
  it('does not render when closed', () => {
    render(<Harness />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders with the correct ARIA attributes when open', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')

    const title = screen.getByRole('heading', { name: 'Test dialog' })
    expect(dialog).toHaveAttribute('aria-labelledby', title.id)

    const description = screen.getByText('A test description.')
    expect(dialog).toHaveAttribute('aria-describedby', description.id)
  })

  it('locks body scroll while open and restores it on close', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(document.body.style.overflow).toBe('')
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    expect(document.body.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(document.body.style.overflow).toBe('')
  })

  it('renders as an alertdialog when alert is set', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(
      <Dialog open onClose={onClose} title="Test dialog">
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    rerender(
      <Dialog open onClose={onClose} title="Test dialog" alert>
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('applies the size class, defaulting to md', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(
      <Dialog open onClose={onClose} title="Test dialog">
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('dialog--md')

    rerender(
      <Dialog open onClose={onClose} title="Test dialog" size="lg">
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('dialog--lg')
    expect(screen.getByRole('dialog')).not.toHaveClass('dialog--md')
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onClose when Escape is pressed', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Dialog open onClose={onClose} title="Test dialog">
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not close on Escape when closeOnEscape is false', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(
      <Dialog open onClose={onClose} title="Test dialog" closeOnEscape={false}>
        <button type="button">Action</button>
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    rerender(
      <Dialog open onClose={onClose} title="Test dialog">
        <button type="button">Action</button>
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('applies a custom className to the dialog', () => {
    const onClose = vi.fn()
    render(
      <Dialog open onClose={onClose} title="Test dialog" className="my-dialog">
        <button type="button">Action</button>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveClass('dialog')
    expect(dialog).toHaveClass('dialog--md')
    expect(dialog).toHaveClass('my-dialog')
  })

  it('hides the close button when showCloseButton is false', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(
      <Dialog open onClose={onClose} title="Test dialog" showCloseButton={false}>
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.queryByRole('button', { name: 'Close dialog' })).not.toBeInTheDocument()
    // Focus falls back to the first focusable child.
    expect(screen.getByRole('button', { name: 'Action' })).toHaveFocus()

    rerender(
      <Dialog open onClose={onClose} title="Test dialog">
        <button type="button">Action</button>
      </Dialog>,
    )
    expect(screen.getByRole('button', { name: 'Close dialog' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('traps focus inside the dialog while open', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))

    // Initial focus lands on the first focusable element: the close button.
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

    // Tab through every focusable element and wrap back to the start.
    await user.tab()
    expect(screen.getByLabelText('Name')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Submit' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

    // Shift+Tab from the first element wraps to the last.
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Submit' })).toHaveFocus()

    // The outside link never receives focus while the dialog is open.
    expect(screen.getByRole('link', { name: 'Outside link' })).not.toHaveFocus()
  })

  it('pulls focus back in when it escapes programmatically', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

    // Focus the link behind the dialog directly, bypassing the Tab trap.
    screen.getByRole('link', { name: 'Outside link' }).focus()
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()
  })

  it('returns focus to the trigger after closing', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Open dialog' })
    await user.click(trigger)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes via the close button', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    await user.click(screen.getByRole('button', { name: 'Close dialog' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on overlay click only when closeOnOverlayClick is set', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    // Clicking the overlay (the dialog's parent) does nothing by default.
    await user.click(screen.getByRole('dialog').parentElement!)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    rerender(<Harness closeOnOverlayClick />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    await user.click(screen.getByRole('dialog').parentElement!)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('focuses the initialFocus element when it is inside the dialog', async () => {
    const user = userEvent.setup()

    function FocusHarness() {
      const [open, setOpen] = useState(false)
      const cancelRef = useRef<HTMLButtonElement>(null)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open dialog
          </button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Test dialog"
            initialFocus={cancelRef}
          >
            <label>
              Name
              <input type="text" />
            </label>
            <div className="dialog-actions">
              <button type="button" ref={cancelRef}>
                Cancel
              </button>
              <button type="submit">Submit</button>
            </div>
          </Dialog>
        </>
      )
    }

    render(<FocusHarness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('falls back to the first focusable element when initialFocus is empty', async () => {
    const user = userEvent.setup()

    function EmptyRefHarness() {
      const [open, setOpen] = useState(false)
      const emptyRef = useRef<HTMLButtonElement>(null)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open dialog
          </button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Test dialog"
            initialFocus={emptyRef}
          >
            <label>
              Name
              <input type="text" />
            </label>
            <div className="dialog-actions">
              <button type="button">Cancel</button>
              <button type="submit">Submit</button>
            </div>
          </Dialog>
        </>
      )
    }

    render(<EmptyRefHarness />)
    await user.click(screen.getByRole('button', { name: 'Open dialog' }))
    // The close button is the first focusable element in DOM order.
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()
  })
})
