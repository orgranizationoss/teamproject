import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel, busy = false }) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    cancelButton.current?.focus();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} className="confirm-dialog paper-panel" aria-labelledby="confirm-title"
    aria-describedby="confirm-description" onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}>
    <h2 id="confirm-title">{title}</h2>
    <div id="confirm-description">{children}</div>
    <div className="button-row">
      <button ref={cancelButton} type="button" className="button-secondary" disabled={busy} onClick={onCancel}>돌아가기</button>
      <button type="button" className="button-primary" disabled={busy} onClick={onConfirm}>{busy ? '처리 중…' : confirmLabel}</button>
    </div>
  </dialog>;
}
