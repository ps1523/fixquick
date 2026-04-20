import { useState } from 'react';
import { addReviewToDb, markBookingAsReviewed } from './supabaseClient';

// Add CSS animation for spinner
const styles = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

export default function ReviewForm({ booking, onReviewSubmit, theme }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('⭐ Please select a rating before submitting');
      return;
    }

    setSubmitting(true);
    try {
      const review = {
        id: `review_${Date.now()}`,
        bookingId: booking.booking_id,
        serviceId: booking.service,
        userId: booking.user_id,
        providerId: booking.provider_id || null,
        rating: rating,
        comment: comment,
        submittedAt: new Date().toISOString()
      };

      const result = await addReviewToDb(review);
      if (result) {
        // Mark booking as reviewed
        try {
          await markBookingAsReviewed(booking.booking_id);
        } catch (err) {
          console.warn('⚠️ Could not mark booking as reviewed:', err);
        }
        setSubmitted(true);
        if (onReviewSubmit) onReviewSubmit(review);
        setTimeout(() => setSubmitted(false), 3000);
        
        // Clear form
        setRating(0);
        setComment('');
      } else {
        alert('❌ Failed to submit review. Please try again.');
      }
    } catch (err) {
      console.error('❌ Error submitting review:', err);
      alert('❌ Error: ' + (err.message || 'Failed to submit review. Please check your connection and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div style={{
        padding: 24,
        borderRadius: 16,
        background: `linear-gradient(135deg, ${theme.success}22, ${theme.success}11)`,
        border: `2px solid ${theme.success}`,
        textAlign: 'center',
        marginBottom: 20,
        backdropFilter: 'blur(20px)',
        boxShadow: `0 12px 40px ${theme.success}20, inset 0 1px 1px rgba(255,255,255,0.2)`
      }}>
        <div style={{ color: theme.success, fontSize: 18, fontWeight: 700 }}>
          ✅ Thank you for your review!
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{
      padding: 28,
      borderRadius: 16,
      background: `linear-gradient(135deg, ${theme.primary}08 0%, ${theme.primary}04 100%)`,
      border: `1.5px solid ${theme.primary}20`,
      marginBottom: 20,
      backdropFilter: 'blur(20px)',
      boxShadow: `0 12px 40px ${theme.primary}15, inset 0 1px 1px rgba(255,255,255,0.1)`
    }}>
      <h3 style={{ color: "#0052ff", marginTop: 0, fontSize: 20, fontWeight: 700, marginBottom: 8 }}>⭐ Rate This Service</h3>
      <p style={{ color: "#ff5500", fontSize: 13, marginBottom: 24, fontWeight: 600 }}>Share your experience to help others</p>

      {/* Star Rating */}
      <div style={{ marginBottom: 28 }}>
        <label style={{ color: "#0052ff", display: 'block', marginBottom: 14, fontWeight: 700, fontSize: 15 }}>
          Your Rating
        </label>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              style={{
                fontSize: 44,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                opacity: (hoveredRating || rating) >= star ? 1 : 0.25,
                transform: (hoveredRating || rating) >= star ? 'scale(1.2)' : 'scale(1)',
                transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                padding: 0,
                filter: (hoveredRating || rating) >= star ? 'drop-shadow(0 4px 12px #ff9500)' : 'none'
              }}
            >
              ⭐
            </button>
          ))}
        </div>
        {rating > 0 && (
          <div style={{ color: theme.accent, fontSize: 13, marginTop: 12, fontWeight: 600 }}>
            ✓ {rating} out of 5 stars selected
          </div>
        )}
      </div>

      {/* Comment */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ color: "#0052ff", display: 'block', marginBottom: 12, fontWeight: 700, fontSize: 15 }}>
          Your Feedback (Optional)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this service..."
          style={{
            width: '100%',
            padding: 14,
            borderRadius: 12,
            border: `1.5px solid ${theme.primary}30`,
            background: `rgba(255,255,255,0.04)`,
            color: theme.text,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 14,
            resize: 'vertical',
            minHeight: 110,
            boxSizing: 'border-box',
            backdropFilter: 'blur(10px)',
            boxShadow: `inset 0 2px 8px rgba(0,0,0,0.1)`,
            transition: 'all 0.3s ease'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = `${theme.primary}60`;
            e.target.style.boxShadow = `inset 0 2px 8px rgba(0,0,0,0.1), 0 0 20px ${theme.primary}20`;
            e.target.style.background = `rgba(255,255,255,0.08)`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = `${theme.primary}30`;
            e.target.style.boxShadow = `inset 0 2px 8px rgba(0,0,0,0.1)`;
            e.target.style.background = `rgba(255,255,255,0.04)`;
          }}
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitting || rating === 0}
        style={{
          width: '100%',
          padding: '14px 24px',
          borderRadius: 12,
          border: 'none',
          background: rating > 0 
            ? `linear-gradient(135deg, ${theme.primary} 0%, ${theme.accent} 100%)`
            : `linear-gradient(135deg, ${theme.muted}40, ${theme.muted}20)`,
          color: '#fff',
          fontWeight: 700,
          cursor: submitting || rating === 0 ? 'not-allowed' : 'pointer',
          opacity: submitting || rating === 0 ? 0.6 : 1,
          transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          fontSize: 16,
          boxShadow: rating > 0
            ? `0 8px 24px ${theme.primary}30, inset 0 1px 1px rgba(255,255,255,0.2)`
            : 'inset 0 1px 1px rgba(0,0,0,0.1)',
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseEnter={(e) => {
          if (rating > 0 && !submitting) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 12px 32px ${theme.primary}40, inset 0 1px 1px rgba(255,255,255,0.3)`;
          }
        }}
        onMouseLeave={(e) => {
          if (rating > 0) {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = `0 8px 24px ${theme.primary}30, inset 0 1px 1px rgba(255,255,255,0.2)`;
          }
        }}
      >
        {submitting ? (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
            Submitting...
          </span>
        ) : (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            📤 Submit Review
          </span>
        )}
      </button>
      
      {/* Download Reviews Button */}
      <button
        type="button"
        onClick={() => {
          const reviewData = [{
            rating: rating,
            comment: comment,
            date: new Date().toLocaleString()
          }];
          const csv = 'Rating,Comment,Date\n' + reviewData.map(r => `"${r.rating}","${r.comment.replace(/"/g, '""')}","${r.date}"`).join('\n');
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `review_${Date.now()}.csv`;
          link.click();
          URL.revokeObjectURL(url);
        }}
        style={{
          width: '100%',
          padding: '12px 24px',
          borderRadius: 12,
          border: `2px solid ${theme.primary}40`,
          background: `${theme.primary}08`,
          color: theme.primary,
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          fontSize: 14,
          marginTop: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = `${theme.primary}15`;
          e.currentTarget.style.borderColor = `${theme.primary}80`;
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = `${theme.primary}08`;
          e.currentTarget.style.borderColor = `${theme.primary}40`;
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        📥 Download Review
      </button>
    </form>
  );
}
