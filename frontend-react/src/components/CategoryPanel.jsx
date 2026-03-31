import { useState, useEffect } from 'react'
import { getCategoryDetail } from '../api'

// Animated height expand/collapse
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
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
      </button>

      <SubList open={open}>
        {loading ? (
          <div style={{ padding: '8px 28px', fontSize: 11, color: 'var(--txt-3)', display:'flex', alignItems:'center', gap:8 }}>
            <div className="spinner spinner-sm" />
            Loading…
          </div>
        ) : (subs || []).map(sub => (
          <button
            key={sub.id}
            className={`tree-sub-btn${selection.subId === sub.id ? ' active' : ''}`}
            onClick={() => onSubcategorySelect(cat.id, sub.id, cat.name, sub.name)}
          >
            <span className="tree-sub-dot" />
            <span className="tree-sub-name">{sub.name}</span>
            <span className="tree-sub-count">{sub.contact_count}</span>
          </button>
        ))}
      </SubList>
    </div>
  )
}

export default function CategoryPanel({
  categories, loading, error,
  selection, onCategorySelect, onSubcategorySelect, onRefresh
}) {
  return (
    <aside className="cat-panel">
      <div className="cat-panel-head">
        <span className="cat-panel-label">ALL CONTACTS</span>
        <button className="cat-panel-refresh" onClick={onRefresh} title="Refresh categories">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-3.07"/>
          </svg>
        </button>
      </div>

      <div className="cat-tree">
        {loading && (
          <div className="tree-loading">
            <div className="spinner spinner-sm" />
            <span>Loading categories…</span>
          </div>
        )}
        {error && !loading && (
          <div className="tree-error">
            ⚠️ Could not load categories.<br />
            Make sure the backend is running on port 8000.
          </div>
        )}
        {!loading && !error && categories.map(cat => (
          <CategoryItem
            key={cat.id}
            cat={cat}
            selection={selection}
            onCategorySelect={onCategorySelect}
            onSubcategorySelect={onSubcategorySelect}
          />
        ))}
      </div>
    </aside>
  )
}
