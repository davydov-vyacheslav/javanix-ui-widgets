import { useId, useState } from 'react'
import { ConfirmDialog } from './ConfirmDialog'
import { cx } from './cx'
import { resolveLabels, type Labels } from './labels'

export interface AccountDataSectionProps {
  /** Downloads the user's data. Throw (reject) to show the error; the section ignores a second press while it runs. */
  onExport: () => Promise<void>
  /** Deletes the account. Reject to keep the confirmation open with the error; resolve and the section closes it. */
  onDelete: () => Promise<void>
  /** What is lost, in the app's words ("your projects and pins"): the body of the confirmation. */
  deleteBody: string
  /** Turns a rejection into the text shown; defaults to the `genericError` label. */
  errorText?: (error: unknown) => string
  /** Heading; defaults to the `dataTitle` label. */
  title?: string
  labels?: Partial<Labels>
  className?: string
}

/**
 * The account data block of a settings screen: export of the user's data and deletion of the account with a
 * confirmation. The calls, the wording of what is lost and the error texts belong to the app; the widget owns the flow
 * (busy states, one request at a time, the error stays visible, the confirmation is a modal `Dialog`).
 */
export function AccountDataSection({
  onExport,
  onDelete,
  deleteBody,
  errorText,
  title,
  labels,
  className,
}: AccountDataSectionProps) {
  const l = resolveLabels(labels)
  const headingId = useId()
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const message = (error: unknown) => errorText?.(error) ?? l.genericError

  async function exportData() {
    // a second press while the file is being made must not download it twice
    if (exporting) return
    setExporting(true)
    setExportError(null)
    try {
      await onExport()
    } catch (error) {
      setExportError(message(error))
    } finally {
      setExporting(false)
    }
  }

  async function deleteAccount() {
    if (deleting) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await onDelete()
      setConfirming(false)
    } catch (error) {
      setDeleteError(message(error))
    } finally {
      setDeleting(false)
    }
  }

  function closeDialog() {
    setConfirming(false)
    setDeleteError(null)
  }

  return (
    <section aria-labelledby={headingId} className={cx('pw', 'pw-data', className)}>
      <h2 id={headingId} className="pw-data-title">
        {title ?? l.dataTitle}
      </h2>
      <div className="pw-card pw-data-actions">
        <button
          type="button"
          className="pw-btn"
          aria-busy={exporting}
          disabled={exporting}
          onClick={() => void exportData()}
        >
          {exporting ? l.exporting : l.exportData}
        </button>
        {exportError && (
          <p role="alert" className="pw-data-error">
            {exportError}
          </p>
        )}
        <button type="button" className="pw-btn pw-btn--danger-outline" onClick={() => setConfirming(true)}>
          {l.deleteAccount}
        </button>
      </div>
      {confirming && (
        <ConfirmDialog
          title={l.deleteAccountTitle}
          body={deleteBody}
          confirmLabel={l.deleteAccountConfirm}
          cancelLabel={l.cancel}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void deleteAccount()}
          onCancel={closeDialog}
        />
      )}
    </section>
  )
}
