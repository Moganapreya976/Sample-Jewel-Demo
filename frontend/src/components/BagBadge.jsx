export default function BagBadge({ count }) {
  if (!count || count <= 0) return null
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '20px',
        height: '20px',
        padding: '0 5px',
        background: 'var(--color-gold)',
        color: 'var(--color-navy)',
        borderRadius: '10px',
        fontSize: '0.7rem',
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      {count}
    </span>
  )
}
