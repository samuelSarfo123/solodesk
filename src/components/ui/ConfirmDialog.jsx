import { useEffect, useId, useRef } from "react";
import Button from "./Button";

export default function ConfirmDialog({ isOpen, title= "Are you sure", description, confirmLabel = "confirm", cancelLabel = "cancel", variant = "danger", isPending = false, error= "", onConfirm, onClose }) {
    const dialogRef = useRef(null)
    const cancelButtonRef = useRef(null)
    const titleId = useId()
    const descriptionId = useId();
    useEffect(() => {
        const dialog = dialogRef.current;

        if (isOpen && !dialogRef.open){
            dialog.showModal();
            cancelButtonRef.current?.focus()
        } else if (isOpen && dialog.open){
            dialog.close()
        }
    }, [isOpen])


  // Close the native dialog if this component unmounts.
  useEffect(() => {
    const dialog = dialogRef.current;

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function handleCancel(event) {
    // Keep React state in control of closing.
    event.preventDefault();

    if (!isPending) {
      onClose();
    }
  }


  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={isPending}
      onCancel={handleCancel}
    >
       <h2 id={titleId}>{title}</h2>

        {description && (
        <p id={descriptionId} className="confirm-dialog-description">
          {description}
        </p>
      )}

      {error && (
        <p className="confirm-dialog-error" role="alert">
          {error}
        </p>
      )}

      <div className="confirm-dialog-actions">
        <button
          ref={cancelButtonRef}
          type="button"
          className="button button--secondary"
          disabled={isPending}
          onClick={onClose}
        >
          {cancelLabel}
        </button>

        <Button
          variant={variant}
          disabled={isPending}
          onClick={onConfirm}
        >
          {isPending ? "Please wait…" : confirmLabel}
        </Button>
      </div>
    </dialog> 
  )
}
