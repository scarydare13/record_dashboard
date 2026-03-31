import { useState } from 'react'

export default function Header({ totalContacts, globalSearch, onGlobalSearch }) {
  return (
    <header className="header">
      {/* Logo */}
      <div className="header-logo">
        <div className="header-logo-icon">📒</div>
        <div className="header-logo-text">
          <span className="header-logo-name">AddressBook</span>
          <span className="header-logo-sub">Emergency Contact Directory</span>
        </div>
      </div>

      {/* Search */}
      <div className="header-search-wrap">
        <div className="header-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search contacts, offices, numbers…"
            value={globalSearch}
            onChange={e => onGlobalSearch(e.target.value)}
            id="global-search"
          />
          {globalSearch && (
            <button
              onClick={() => onGlobalSearch('')}
              style={{ background:'none', border:'none', cursor:'pointer', color:'var(--txt-3)', lineHeight:1 }}
              aria-label="Clear search"
            >✕</button>
          )}
        </div>
      </div>

      {/* Right */}
      <div className="header-right">
        {totalContacts !== null && (
          <div className="header-total">
            <span className="header-total-num">{totalContacts.toLocaleString()}</span>
            <span className="header-total-lbl">contacts</span>
          </div>
        )}
        <div className="header-avatar" title="Admin">A</div>
      </div>
    </header>
  )
}
