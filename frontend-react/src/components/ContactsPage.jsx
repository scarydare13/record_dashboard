import { useState, useEffect } from 'react'
import { getAllContacts, getSubcategoryContacts } from '../api'
import Avatar from './Avatar'

export default function ContactsPage({ 
  selection, 
  categories, 
  globalSearch, 
  onContactClick, 
  onSelectAll, 
  onCategorySelect, 
  showToast 
}) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(12) // Adjusted to 12 for better grid math
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [typeFilter, setTypeFilter] = useState('')
  const [sort, setSort] = useState({ field: 'name', dir: 'asc' })
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'table'

  useEffect(() => {
    setLoading(true)
    let promise
    const params = {
      page,
      page_size: pageSize,
      search: globalSearch || '',
      contact_type: typeFilter
    }

    if (selection.subId) {
      promise = getSubcategoryContacts(selection.catId, selection.subId, params)
    } else {
      if (selection.catId) params.category_id = selection.catId
      promise = getAllContacts(params)
    }

    promise
      .then(data => {
        setContacts(data.contacts || [])
        setTotal(data.total || 0)
        setTotalPages(data.total_pages || 1)
      })
      .catch(err => {
        console.error(err)
        showToast('❌ Failed to load contacts')
      })
      .finally(() => setLoading(false))
  }, [selection, globalSearch, typeFilter, page, pageSize, showToast])

  const handleSort = (field) => {
    const dir = sort.field === field && sort.dir === 'asc' ? 'desc' : 'asc'
    setSort({ field, dir })
    const sorted = [...contacts].sort((a, b) => {
      const valA = (a[field] || '').toString().toLowerCase()
      const valB = (b[field] || '').toString().toLowerCase()
      return dir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA)
    })
    setContacts(sorted)
  }

  const handleExport = () => {
    if (!contacts.length) return showToast('⚠️ No contacts to export');
    const headers = ['Name', 'Subcategory', 'Office', 'Phone', 'Alt Phone', 'Type'];
    const rows = contacts.map(c => [
      `"${c.name || ''}"`,
      `"${[c.category_name, c.subcategory_name].filter(Boolean).join(' > ')}"`,
      `"${c.office_name || ''}"`,
      `"${c.number || ''}"`,
      `"${c.alt_number || ''}"`,
      `"${c.type || ''}"`
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Contacts_Export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📥 Exported successfully');
  }

  const renderPagination = () => {
    const pages = []
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
            pages.push(i)
        } else if (pages[pages.length - 1] !== '...') {
            pages.push('...')
        }
    }

    return (
      <div className="pager-btns">
        <button className="pg-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
          Previous
        </button>
        {pages.map((p, i) => (
          p === '...' ? (
            <span key={`ell-${i}`} className="pg-ellipsis">...</span>
          ) : (
            <button 
              key={p} 
              className={`pg-num ${page === p ? 'pg-active' : ''}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          )
        ))}
        <button className="pg-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
          Next
        </button>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title-wrap">
          <h1 className="page-title">{selection.subName || selection.catName || 'All Contacts'}</h1>
          <div className="breadcrumb">
            <span className="bc" onClick={onSelectAll}>All Contacts</span>
            {selection.catName && (
              <>
                <span className="bc-sep">›</span>
                <span className={`bc ${!selection.subName ? 'active' : ''}`} onClick={() => onCategorySelect(selection.catId, selection.catName)}>
                  {selection.catName}
                </span>
              </>
            )}
            {selection.subName && (
              <>
                <span className="bc-sep">›</span>
                <span className="bc active">{selection.subName}</span>
              </>
            )}
          </div>
        </div>
        
        <div className="page-actions">
          {/* View Toggle Group */}
          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} 
              onClick={() => setViewMode('table')} 
              title="Table View"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
            </button>
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} 
              onClick={() => setViewMode('grid')} 
              title="Grid View"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </button>
          </div>

          <button className="icon-btn" title="Export to CSV" onClick={handleExport}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="stats-row">
        {categories.map(cat => (
          <div 
            key={cat.id} 
            className={`stat-card ${selection.catId === cat.id ? 'selected' : ''}`}
            onClick={() => onCategorySelect(cat.id, cat.name)}
          >
            <span className="stat-icon">{cat.icon}</span>
            <div className="stat-info">
              <span className="stat-name">{cat.name}</span>
              <span className="stat-num">{cat.total_contacts}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="type-bar">
        {['All', 'Office', 'Officer', 'Official', 'Station', 'Emergency', 'Technical'].map(type => (
          <button 
            key={type}
            className={`type-tab ${ (type === 'All' ? '' : type) === typeFilter ? 'active' : ''}`}
            onClick={() => { setTypeFilter(type === 'All' ? '' : type); setPage(1); }}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="table-card" style={{ background: viewMode === 'grid' ? 'transparent' : 'var(--bg-surface)', border: viewMode === 'grid' ? 'none' : '1px solid var(--border)', boxShadow: viewMode === 'grid' ? 'none' : 'var(--shadow-md)' }}>
        
        <div className="table-toolbar" style={{ borderRadius: viewMode === 'grid' ? 'var(--r3)' : '0', border: viewMode === 'grid' ? '1px solid var(--border)' : 'none', borderBottom: '1px solid var(--border)', marginBottom: viewMode === 'grid' ? '16px' : '0' }}>
          <div className="show-wrap">
            <span>Show</span>
            <select value={pageSize} onChange={e => { setPageSize(parseInt(e.target.value)); setPage(1); }}>
              <option value="12">12</option>
              <option value="24">24</option>
              <option value="48">48</option>
            </select>
            <span>entries</span>
          </div>
          <div className="search-wrap">
            <input 
              type="text" 
              placeholder="Filter these results..." 
              value={globalSearch} 
              readOnly 
              style={{ opacity: 0.5 }}
            />
          </div>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div style={{ padding: '80px', display: 'flex', justifyContent: 'center' }}>
            <div className="spinner spinner-lg"></div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && contacts.length === 0 && (
          <div className="tbl-empty">
            <div className="tbl-empty-icon">📂</div>
            <div className="tbl-empty-title">No contacts found</div>
            <div className="tbl-empty-sub">Try searching for something else</div>
          </div>
        )}

        {/* GRID VIEW */}
        {!loading && contacts.length > 0 && viewMode === 'grid' && (
          <div className="grid-wrap">
            {contacts.map(c => (
              <div key={c.id} className="grid-card" onClick={() => onContactClick(c)}>
                <div className="gc-header">
                  <Avatar name={c.name} size={48} className="gc-av" />
                  <div className="gc-title">
                    <h4>{c.name}</h4>
                    <span>{[c.category_name, c.subcategory_name].filter(Boolean).join(' › ')}</span>
                  </div>
                </div>
                <div className="gc-body">
                  <div className="gc-info">
                    <span>🏢</span>
                    <p>{c.office_name || 'N/A'}</p>
                  </div>
                  <div className="gc-info gc-num">
                    <span>📞</span>
                    <p>{c.number}</p>
                  </div>
                </div>
                <div className="gc-footer">
                  <span className={`badge badge-${c.type}`}>{c.type}</span>
                  <button 
                    className="gc-action-btn"
                    onClick={(e) => { e.stopPropagation(); window.location.href = `tel:${c.number}`; }}
                  >
                    Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TABLE VIEW */}
        {!loading && contacts.length > 0 && viewMode === 'table' && (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} className={sort.field === 'name' ? sort.dir : ''}>
                    Contact Name <span className="sort-arr">↕</span>
                  </th>
                  <th onClick={() => handleSort('office_name')} className={sort.field === 'office_name' ? sort.dir : ''}>
                    Office Name <span className="sort-arr">↕</span>
                  </th>
                  <th onClick={() => handleSort('number')} className={sort.field === 'number' ? sort.dir : ''}>
                    Contact Number <span className="sort-arr">↕</span>
                  </th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map(c => (
                  <tr key={c.id} onClick={() => onContactClick(c)}>
                    <td>
                      <div className="name-cell">
                        <Avatar name={c.name} />
                        <div>
                          <div className="name-text">{c.name}</div>
                          <div className="name-sub">{[c.category_name, c.subcategory_name].filter(Boolean).join(' › ')}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.office_name}</td>
                    <td>
                      <div className="num-cell">
                        <div className="num-primary"><span className="num-dot" /> {c.number}</div>
                        {c.alt_number && <div className="num-alt"><span className="num-dot num-dot-b" /> {c.alt_number}</div>}
                      </div>
                    </td>
                    <td><span className={`badge badge-${c.type}`}>{c.type}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pager" style={{ borderRadius: viewMode === 'grid' ? 'var(--r3)' : '0', border: viewMode === 'grid' ? '1px solid var(--border)' : 'none', marginTop: viewMode === 'grid' ? '16px' : '0' }}>
          <div className="pager-info">
            Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} entries
          </div>
          {renderPagination()}
        </div>
      </div>
    </div>
  )
}
