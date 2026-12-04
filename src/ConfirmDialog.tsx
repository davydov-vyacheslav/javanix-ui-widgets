import { Dialog } from './Dialog'

export interface ConfirmDialogProps {
  title: string
  body: string
  confirmLabel: string
  cancelLabel: string
  /** A request is running: the confirm button is disabled. */
  busy: boolean
  /** An error keeps the dialog open and is announced above the buttons. */
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Modal confirmation of a destructive action. It is a `Dialog`: the page behind is inert, focus stays inside, Escape
 * cancels and focus goes back to the opener. Focus starts on Cancel, the confirm button is the danger button.
 */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  busy,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog title={title} onClose={onCancel}>
      <p className="pw-dialog-body">{body}</p>
      {error && (
        <p role="alert" className="pw-dialog-error">
          {error}
        </p>
      )}
      <div className="pw-dialog-actions">
        <button type="button" autoFocus className="pw-btn" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="pw-btn pw-btn--danger" disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
