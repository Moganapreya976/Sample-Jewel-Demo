import { useState, useEffect, useCallback } from 'react'
import { getRecommendations, addToBag } from '../api.js'
import { getClientId, formatPrice } from '../utils.js'
import { useBag } from '../context/BagContext.jsx'
import './RecommendationPanel.css'

const CATEGORIES = ['All', 'Engagement Rings', 'Necklaces', 'Pendants', 'Earrings', 'Bracelets']

export default function RecommendationPanel() {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [category, setCategory] = useState('All')
  const [maxBudget, setMaxBudget] = useState('')
  const [addingId, setAddingId] = useState(null)
  const { refreshBag } = useBag()

  const fetchRecommendations = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const clientId = getClientId()
      const preferences = {}
      if (category && category !== 'All') preferences.category = category
      if (maxBudget) preferences.maxBudget = Number(maxBudget)
      const data = await getRecommendations(clientId, preferences)
      setRecommendations(Array.isArray(data) ? data : [])
    } catch (err) {
      setError('Could not load recommendations.')
    } finally {
      setLoading(false)
    }
  }, [category, maxBudget])

  useEffect(() => {
    fetchRecommendations()
  }, [])

  const handleAddToBag = async (item) => {
    const id = item.id || item.jewelryItemId || item._id
    setAddingId(id)
    try {
      const clientId = getClientId()
      await addToBag(clientId, id, 1)
      await refreshBag(clientId)
    } catch {
      // ignore add errors silently in panel
    } finally {
      setAddingId(null)
    }
  }

  return (
    <aside className="recommendation-panel">
      <h2 className="rec-title">Curated for Your Style</h2>

      <div className="rec-form">
        <div className="rec-form-group">
          <label htmlFor="rec-category">Category</label>
          <select
            id="rec-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="rec-form-group">
          <label htmlFor="rec-budget">Max Budget ($)</label>
          <input
            id="rec-budget"
            type="number"
            min="0"
            placeholder="No limit"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
          />
        </div>
        <button className="rec-refresh-btn" onClick={fetchRecommendations} disabled={loading}>
          {loading ? 'Loading…' : 'Refresh Recommendations'}
        </button>
      </div>

      <div className="rec-list">
        {loading && <div className="spinner" />}

        {!loading && error && (
          <p className="rec-error">{error}</p>
        )}

        {!loading && !error && recommendations.length === 0 && (
          <p className="rec-empty">No recommendations available.</p>
        )}

        {!loading && recommendations.map((rec, idx) => {
          const item = rec.item || rec
          const price = item.price ?? item.basePrice ?? 0
          const itemId = item.id || item.jewelryItemId || item._id || idx
          const reason = rec.reason || ''
          const imageUrl = item.image_url || item.imageUrl ||
            `https://placehold.co/80x80/f8f4ef/c9a84c?text=${encodeURIComponent(item.name || 'J')}`

          return (
            <div key={itemId} className="rec-item">
              <img src={imageUrl} alt={item.name || 'Jewelry'} className="rec-item-img" />
              <div className="rec-item-info">
                <p className="rec-item-name">{item.name || 'Unnamed'}</p>
                <p className="rec-item-price">{formatPrice(price)}</p>
                {reason && <p className="rec-item-reason">"{reason}"</p>}
                <button
                  className="rec-add-btn"
                  onClick={() => handleAddToBag(item)}
                  disabled={addingId === itemId}
                >
                  {addingId === itemId ? 'Adding…' : 'Add to Bag'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
