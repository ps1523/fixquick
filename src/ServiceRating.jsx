export default function ServiceRating({ reviews, serviceName, theme }) {
  if (!reviews || reviews.length === 0) {
    return null;
  }

  const averageRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  const ratingPercentage = (averageRating / 5) * 100;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 14px',
      borderRadius: '8px',
      background: `linear-gradient(135deg, ${theme.primary}15, ${theme.primary}08)`,
      border: `1px solid ${theme.primary}40`
    }}>
      {/* Stars */}
      <div style={{ display: 'flex', gap: '2px' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            style={{
              fontSize: '16px',
              opacity: star <= Math.round(averageRating) ? 1 : 0.3
            }}
          >
            ⭐
          </span>
        ))}
      </div>

      {/* Rating Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{
          color: theme.text,
          fontWeight: 600,
          fontSize: '14px'
        }}>
          {averageRating}
        </span>
        <span style={{
          color: theme.muted,
          fontSize: '12px'
        }}>
          ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{
        width: '60px',
        height: '4px',
        borderRadius: '2px',
        background: theme.border,
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${ratingPercentage}%`,
          background: `linear-gradient(90deg, ${theme.success}, ${theme.primary})`,
          transition: 'width 0.3s ease'
        }} />
      </div>
    </div>
  );
}
