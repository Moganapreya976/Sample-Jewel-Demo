import { useState, useEffect, useCallback } from 'react'
import { getInventory, addToBag } from '../api.js'
import { getClientId } from '../utils.js'
import { useBag } from '../context/BagContext.jsx'
import JewelryCard from '../components/JewelryCard.jsx'
import RecommendationPanel from '../components/RecommendationPanel.jsx'
import './HomePage.css'

const CATEGORIES = ['All', 'Engagement Rings', 'Necklaces', 'Pendants', 'Earrings', 'Bracelets']
const MATERIALS = ['All Materials', 'Gold', 'White Gold', 'Rose Gold', 'Platinum', 'Silver']

export default function HomePage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [toastMsg, setToastMsg] = useState(null)

  const [activeCategory, setActiveCategory] = useState('All')
  const [activeMaterial, setActiveMaterial] = useState('All Materials')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [search, setSearch] = useState('')

  const { refreshBag } = useBag()

  const fetchItems = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (activeCategory && activeCategory !== 'All') params.category = activeCategory
      if (activeMaterial && activeMaterial !== 'All Materials') params.material = activeMaterial
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice
      if (search) params.search = search
      const data = await getInventory(params)
      setItems(Array.isArray(data) ? data : [])
    } catch (err) {
      setError('Failed to load products. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [activeCategory, activeMaterial, minPrice, maxPrice, search])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  const handleAddToBag = async (item) => {
    try {
      const clientId = getClientId()
      const id = item.id || item.jewelryItemId || item._id
      await addToBag(clientId, id, 1)
      await refreshBag(clientId)
      showToast(`"${item.name}" added to your bag!`)
    } catch {
      showToast('Could not add item. Please try again.', true)
    }
  }

  const showToast = (msg, isError = false) => {
    setToastMsg({ msg, isError })
    setTimeout(() => setToastMsg(null), 3000)
  }

  const clearFilters = () => {
    setActiveCategory('All')
    setActiveMaterial('All Materials')
    setMinPrice('')
    setMaxPrice('')
    setSearch('')
  }

  return (
    <div className="home-page">
      <div className="container">
        <div className="home-header">
          <h1 className="home-title">Our Collection</h1>
          <p className="home-subtitle">Exquisite pieces crafted for life's most precious moments</p>
        </div>

        <div className="home-layout">
          <section className="products-section">
            <div className="filters-bar">
              <div className="category-filters">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    className={`category-btn${activeCategory === cat ? ' active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="filters-controls">
                <select
                  value={activeMaterial}
                  onChange={(e) => setActiveMaterial(e.target.value)}
                  className="filter-select"
                >
                  {MATERIALS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <div className="price-range">
                  <input
                    type="number"
                    placeholder="Min $"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="price-input"
                    min="0"
                  />
                  <span className="price-sep">–</span>
                  <input
                    type="number"
                    placeholder="Max $"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="price-input"
                    min="0"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Search jewelry…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="search-input"
                />

                <button className="clear-filters-btn" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            </div>

            {loading && <div className="spinner" />}

            {!loading && error && (
              <div className="error-message">{error}</div>
            )}

            {!loading && !error && items.length === 0 && (
              <div className="empty-state">
                <h3>No items found</h3>
                <p>Try adjusting your filters or search terms.</p>
              </div>
            )}

            {!loading && !error && items.length > 0 && (
              <div className="product-grid">
                {items.map((item) => (
                  <JewelryCard
                    key={item.id || item.jewelryItemId || item._id}
                    item={item}
                    onAddToBag={handleAddToBag}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="sidebar-section">
            <RecommendationPanel />
          </aside>
        </div>
      </div>

      {toastMsg && (
        <div className={`toast${toastMsg.isError ? ' toast--error' : ''}`}>
          {toastMsg.msg}
        </div>
      )}
    </div>
  )
}
