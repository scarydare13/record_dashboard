import { useState, useEffect, useCallback, useRef } from 'react'
import Header from './components/Header'
import NavigationSidebar from './components/NavigationSidebar'
import ContactsPage from './components/ContactsPage'
import PlaceholderPage from './components/PlaceholderPage'
import ContactModal from './components/ContactModal'
import Toast from './components/Toast'
import { getCategories } from './api'

export default function App() {
  const [activePage, setActivePage]       = useState('allcontacts')
  const [categories, setCategories]       = useState([])
  const [catLoading, setCatLoading]       = useState(true)
  const [catError, setCatError]           = useState(false)
  const [selection, setSelection]         = useState({ catId: null, subId: null, catName: '', subName: '' })
  const [globalSearch, setGlobalSearch]   = useState('')
  const [selectedContact, setSelectedContact] = useState(null)
  const [toasts, setToasts]               = useState([])
  const [totalContacts, setTotalContacts] = useState(null)
  const toastId = useRef(0)

  // Load top-level categories
  useEffect(() => {
    setCatLoading(true)
    setCatError(false)
    getCategories()
      .then(data => {
        setCategories(data.categories || [])
        const total = (data.categories || []).reduce((s, c) => s + (c.total_contacts || 0), 0)
        setTotalContacts(total)
      })
      .catch(() => setCatError(true))
      .finally(() => setCatLoading(false))
  }, [])

  const showToast = useCallback((msg) => {
    const id = ++toastId.current
    setToasts(prev => [...prev, { id, msg }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2800)
  }, [])

  const handlePageChange = (page) => {
    setActivePage(page)
    // Reset selection when leaving contacts page
    if (page !== 'allcontacts') setSelection({ catId: null, subId: null, catName: '', subName: '' })
  }

  const handleCategorySelect = (catId, catName) =>
    setSelection({ catId, subId: null, catName, subName: '' })

  const handleSubcategorySelect = (catId, subId, catName, subName) =>
    setSelection({ catId, subId, catName, subName })

  const handleSelectAll = () =>
    setSelection({ catId: null, subId: null, catName: '', subName: '' })

  return (
    <div className="app-shell">
      <Header
        totalContacts={totalContacts}
        globalSearch={globalSearch}
        onGlobalSearch={v => {
          setGlobalSearch(v)
          if (activePage !== 'allcontacts') setActivePage('allcontacts')
        }}
      />

      <div className="app-body">
        <NavigationSidebar
          activePage={activePage}
          onPageChange={handlePageChange}
          categories={categories}
          loading={catLoading}
          error={catError}
          selection={selection}
          onCategorySelect={handleCategorySelect}
          onSubcategorySelect={handleSubcategorySelect}
          onRefresh={() => {
            setCatLoading(true)
            setCatError(false)
            getCategories()
              .then(d => { setCategories(d.categories || []); setCatError(false) })
              .catch(() => setCatError(true))
              .finally(() => setCatLoading(false))
          }}
        />

        <div className="main-area">
          {activePage === 'allcontacts' && (
            <ContactsPage
              key={`${selection.catId}|${selection.subId}`}
              selection={selection}
              categories={categories}
              globalSearch={globalSearch}
              onContactClick={setSelectedContact}
              onSelectAll={handleSelectAll}
              onCategorySelect={handleCategorySelect}
              showToast={showToast}
            />
          )}
          {activePage === 'offices'   && <PlaceholderPage icon="🏛️" title="Offices" />}
          {activePage === 'officials' && <PlaceholderPage icon="👤" title="Officials" />}
          {activePage === 'groups'    && <PlaceholderPage icon="🗂️" title="Groups" />}
          {activePage === 'settings'  && <PlaceholderPage icon="⚙️" title="Settings" />}
        </div>
      </div>

      {selectedContact && (
        <ContactModal
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
          showToast={showToast}
        />
      )}

      <Toast toasts={toasts} />
    </div>
  )
}
