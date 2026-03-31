import { useEffect, useRef } from 'react'
import Avatar, { getAvatarColor, getInitials } from './Avatar'

export default function ContactModal({ contact, onClose, showToast }) {
  const modalRef = useRef(null)

  // Focus trap + Escape key
  useEffect(() => {
    const prev = document.activeElement
    modalRef.current?.focus()
    const handle = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handle)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handle)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])

  const catLabel = [contact.category_name, contact.subcategory_name].filter(Boolean).join(' › ')

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(contact.number)
      showToast('📋 Number copied to clipboard!')
    } catch {
      showToast('📋 ' + contact.number)
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-contact-name"
    >
      <div className="modal" ref={modalRef} tabIndex={-1}>
        {/* Close */}
        <button className="modal-x" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {/* Hero */}
        <div className="modal-hero">
          <div
            className={`modal-av ${getAvatarColor(contact.name)}`}
            style={{ width:58, height:58, fontSize:20 }}
          >
            {getInitials(contact.name)}
          </div>
          <div className="modal-hero-info">
            <h2 className="modal-hero-name" id="modal-contact-name">{contact.name}</h2>
            <div className="modal-hero-tags">
              {catLabel && <span className="tag tag-cat">{catLabel}</span>}
              {contact.type && <span className="tag tag-type">{contact.type}</span>}
            </div>
          </div>
        </div>

        {/* Info rows */}
        <div className="modal-body">
          <div className="info-row">
            <span className="info-icon">🏢</span>
            <div>
              <div className="info-label">Office Name</div>
              <div className="info-value">{contact.office_name}</div>
            </div>
          </div>

          <div className="info-row">
            <span className="info-icon">📞</span>
            <div>
              <div className="info-label">Phone Number</div>
              <div className="info-value">{contact.number}</div>
            </div>
          </div>

          {contact.alt_number && (
            <div className="info-row">
              <span className="info-icon">📱</span>
              <div>
                <div className="info-label">Mobile / Alternate</div>
                <div className="info-value">{contact.alt_number}</div>
              </div>
            </div>
          )}

          {contact.email && (
            <div className="info-row">
              <span className="info-icon">📧</span>
              <div>
                <div className="info-label">Email</div>
                <div className="info-value">{contact.email}</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="modal-footer">
          <button
            className="mf-btn mf-call"
            onClick={() => window.location.href = `tel:${contact.number}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/>
            </svg>
            Call Now
          </button>
          <button className="mf-btn mf-copy" onClick={copyNumber}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            Copy Number
          </button>
        </div>
      </div>
    </div>
  )
}
