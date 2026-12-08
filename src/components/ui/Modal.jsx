import { useEffect, useId, useRef } from "react";
import { FiX } from "react-icons/fi";


export default function Modal({
  isOpen,
  title,
  children,
  onClose,
  isPending = false,
}) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function handleCancel(event) {
    event.preventDefault();

    if (!isPending) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={titleId}
      aria-busy={isPending}
      onCancel={handleCancel}
    >
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>

        <button
          ref={closeButtonRef}
          type="button"
          className="modal-close"
          aria-label="Close dialog"
          disabled={isPending}
          onClick={onClose}
        >
          <FiX aria-hidden="true" />
        </button>
      </div>

      <div className="modal-content">{children}</div>
    </dialog>
  );
}