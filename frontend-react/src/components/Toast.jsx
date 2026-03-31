export default function Toast({ toasts }) {
  if (!toasts.length) return null
  return (
    <div className="toast-wrap" role="region" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className="toast-item">{t.msg}</div>
      ))}
    </div>
  )
}
