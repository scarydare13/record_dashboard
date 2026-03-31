import { useState } from 'react'
import { getCategoryDetail } from '../api'

const MAIN_NAV = [
  {
    id: 'allcontacts', label: 'All Contacts',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    )
  },
  {
    id: 'offices', label: 'Offices',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    )
  },
  {
    id: 'officials', label: 'Officials',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    )
  },
  {
    id: 'groups', label: 'Groups',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    )
  },
]

const SETTINGS = {
  id: 'settings', label: 'Settings',
  icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  )
}

function SubList({ open, children }) {
  return (
    <div
      className="tree-subs"
      style={{
        maxHeight: open ? '600px' : '0',
        overflow: 'hidden',
        transition: 'max-height 0.28s cubic-bezier(.4,0,.2,1)',
      }}
    >
      {children}
    </div>
  )
}

function CategoryItem({ cat, selection, onCategorySelect, onSubcategorySelect }) {
  const [open, setOpen]   = useState(false)
  const [subs, setSubs]   = useState(null)
  const [loading, setLoading] = useState(false)

  const isActive = selection.catId === cat.id && !selection.subId

  const toggle = async () => {
    if (!open && !subs) {
      setLoading(true)
      try {
        const data = await getCategoryDetail(cat.id)
        setSubs(data.subcategories || [])
      } catch {
        setSubs([])
      } finally {
        setLoading(false)
      }
    }
    const willOpen = !open
    setOpen(willOpen)
    if (willOpen) onCategorySelect(cat.id, cat.name)
    else if (isActive) onCategorySelect(null, '')
  }

  return (
    <div className="tree-cat">
      <button
        className={`tree-cat-btn${open ? ' open' : ''}`}
        onClick={toggle}
        aria-expanded={open}
      >
        <span className="tree-cat-icon">{cat.icon}</span>
        <span className="tree-cat-name">{cat.name}</span>
        <span className="tree-chev">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
      </button>

      <SubList open={open}>
        {loading ? (
          <div style={{ padding: '8px 42px', fontSize: 12, color: 'var(--txt-sec)', display:'flex', alignItems:'center', gap:8 }}>
            <div className="spinner spinner-sm" />
            Loading…
          </div>
        ) : (subs || []).map(sub => (
          <button
            key={sub.id}
            className={`tree-sub-btn${selection.subId === sub.id ? ' active' : ''}`}
            onClick={() => onSubcategorySelect(cat.id, sub.id, cat.name, sub.name)}
          >
            <span className="tree-sub-name">{sub.name}</span>
            <span className="tree-sub-count">{sub.contact_count}</span>
          </button>
        ))}
      </SubList>
    </div>
  )
}

export default function NavigationSidebar({
  activePage, onPageChange,
  categories, loading, error,
  selection, onCategorySelect, onSubcategorySelect, onRefresh
}) {
  return (
    <aside className="nav-sidebar">
      {/* SECTION: MAIN SYSTEM VIEWS */}
      <div className="nav-section">
        <h3 className="nav-section-title">Views</h3>
        <nav className="nav-menu">
          {MAIN_NAV.map(item => (
            <button
              key={item.id}
              className={`nav-link${activePage === item.id ? ' active' : ''}`}
              onClick={() => onPageChange(item.id)}
            >
              <span className="nav-link-icon">{item.icon}</span>
              <span className="nav-link-lbl">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {activePage === 'allcontacts' && (
        <>
          <div className="nav-separator" />

          {/* SECTION: CATEGORIES TREE */}
          <div className="nav-section nav-section-tree">
            <div className="nav-section-header">
              <h3 className="nav-section-title">Directories</h3>
              <button className="nav-refresh-btn" onClick={onRefresh} title="Refresh categories">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                   <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.07"/>
                 </svg>
              </button>
            </div>
            
            <div className="cat-tree-unified">
              {loading && (
                <div className="tree-loading">
                  <div className="spinner spinner-sm" />
                  <span>Loading directories…</span>
                </div>
              )}
              {error && !loading && (
                <div className="tree-error">⚠️ Could not load categories. Ensure backend is running.</div>
              )}
              {!loading && !error && categories.map(cat => (
                <CategoryItem
                  key={cat.id}
                  cat={cat}
                  selection={selection}
                  onCategorySelect={(catId, catName) => {
                    onPageChange('allcontacts')
                    onCategorySelect(catId, catName)
                  }}
                  onSubcategorySelect={(catId, subId, catName, subName) => {
                    onPageChange('allcontacts')
                    onSubcategorySelect(catId, subId, catName, subName)
                  }}
                />
              ))}
            </div>
          </div>
        </>
      )}

      <div className="nav-separator" />

      {/* SECTION: SETTINGS */}
      <div className="nav-section nav-section-bottom">
        <button
          className={`nav-link${activePage === 'settings' ? ' active' : ''}`}
          onClick={() => onPageChange('settings')}
        >
          <span className="nav-link-icon">{SETTINGS.icon}</span>
          <span className="nav-link-lbl">Settings</span>
        </button>
      </div>
    </aside>
  )
}
