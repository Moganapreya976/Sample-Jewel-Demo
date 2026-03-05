import { formatPrice, getStarRating } from '../utils.js'
import './JewelryCard.css'

function getAvailabilityInfo(item) {
  // API returns is_available as 0/1
  const available = item.is_available ?? item.isAvailable ?? item.available
  if (available === 0 || available === false) return { label: 'Out of Stock', cls: 'out-of-stock' }
  return { label: 'In Stock', cls: 'in-stock' }
}

export default function JewelryCard({ item, onAddToBag }) {
  const availability = getAvailabilityInfo(item)
  const isOutOfStock = availability.cls === 'out-of-stock'
  const imageUrl = item.image_url || item.imageUrl ||
    `https://placehold.co/400x400/f8f4ef/c9a84c?text=${encodeURIComponent(item.name || 'Jewelry')}`
  const price = item.price ?? item.basePrice ?? 0
  const rating = item.rating ?? item.averageRating ?? 0
  const material = item.material ?? item.primaryMaterial ?? ''
  const stone = item.stone_type ?? item.stone ?? item.primaryStone ?? ''
  const category = item.category ?? item.categoryName ?? ''

  return (
    <article className={`jewelry-card${isOutOfStock ? ' jewelry-card--oos' : ''}`}>
      <div className="card-image-wrap">
        <img
          src={imageUrl}
          alt={item.name || 'Jewelry item'}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://placehold.co/400x400/f8f4ef/c9a84c?text=${encodeURIComponent(item.name || 'Jewelry')}`
          }}
        />
        {isOutOfStock && <div className="card-oos-overlay">Out of Stock</div>}
        {category && <span className="card-category-tag">{category}</span>}
      </div>

      <div className="card-body">
        <h3 className="card-name">{item.name || 'Unnamed Item'}</h3>

        {(material || stone) && (
          <p className="card-material">
            {[material, stone].filter(Boolean).join(' · ')}
          </p>
        )}

        {rating > 0 && (
          <p className="card-rating" title={`${rating} out of 5`}>
            <span className="stars">{getStarRating(rating)}</span>
            <span className="rating-value">({Number(rating).toFixed(1)})</span>
          </p>
        )}

        <div className="card-footer">
          <span className="card-price">{formatPrice(price)}</span>
          <span className={`card-availability ${availability.cls}`}>
            {availability.label}
          </span>
        </div>

        <button
          className="card-add-btn"
          onClick={() => onAddToBag && onAddToBag(item)}
          disabled={isOutOfStock}
          aria-label={`Add ${item.name} to bag`}
        >
          {isOutOfStock ? 'Unavailable' : 'Add to Bag'}
        </button>
      </div>
    </article>
  )
}
