import { createClient } from '@supabase/supabase-js';

// 🔐 Load Supabase credentials from environment variables
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

// ⚠️ Validate that credentials are loaded
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Supabase credentials not found in environment variables!');
  console.error('Make sure .env.local has REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_PUBLISHABLE_KEY');
}

console.log('📡 Supabase URL:', SUPABASE_URL);
console.log('🔑 Supabase Key loaded:', SUPABASE_ANON_KEY ? '✅ Yes' : '❌ No');

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper: attempt insert and if PostgREST reports a missing column, remove it and retry
const safeInsert = async (table, payload) => {
  let attempt = { ...payload };
  const maxAttempts = Math.max(Object.keys(attempt).length, 3);
  for (let i = 0; i < maxAttempts; i++) {
    const { data, error } = await supabase.from(table).insert([attempt]);
    if (!error) return { data, error: null };

    const msg = (error && (error.message || error.error_description || error.details || '')).toString();
    const m = msg.match(/Could not find the '([^']+)' column of '([^']+)'/i);
    if (m) {
      const missing = m[1];
      console.warn(`⚠️ Schema mismatch detected: column '${missing}' not found on table '${table}'. Removing and retrying.`);
      // remove matching key from payload (try exact match and case-insensitive match)
      if (Object.prototype.hasOwnProperty.call(attempt, missing)) {
        delete attempt[missing];
      } else {
        const lc = missing.toLowerCase();
        for (const k of Object.keys(attempt)) {
          if (k.toLowerCase() === lc) { delete attempt[k]; break; }
        }
      }
      // continue retrying with reduced payload
      continue;
    }

    // If error is not a missing-column error, return it immediately
    return { data: null, error };
  }
  return { data: null, error: { message: 'Insert failed after removing unknown columns' } };
};

// ═══════════════════════════════════════════════════════════════════════════════
// USERS FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const addUserToDb = async (user) => {
  console.log("📤 Saving user to Supabase:", user.email);
  console.log("🔍 User details:", user);
  const payload = {
    uid: user.id,
    fname: user.fname,
    lname: user.lname,
    email: user.email,
    mobile: user.mobile || '',
    password: user.password,
    address: user.address || '',
    state: user.state || '',
    city: user.city || ''
  };
  if (user.isAdmin !== undefined) payload.isAdmin = user.isAdmin;

  const { data, error } = await safeInsert('users', payload);
  if (error) {
    console.error('❌ Error adding user:', error.message || error);
    console.error('📋 Full error:', error);
    return null;
  }
  console.log("✅ User saved successfully");
  return data;
};

// Upsert (insert or update) a user — ensures user row exists before saving a booking
export const upsertUserToDb = async (user) => {
  console.log("🔄 Upserting user to Supabase:", user.email);
  const payload = {
    uid: user.id,
    fname: user.fname,
    lname: user.lname,
    email: user.email,
    mobile: user.mobile || '',
    password: user.password || '',
    address: user.address || '',
    state: user.state || '',
    city: user.city || ''
  };
  if (user.isAdmin !== undefined) payload.isAdmin = user.isAdmin;

  const { data, error } = await supabase
    .from('users')
    .upsert([payload], { onConflict: 'uid' });
  if (error) {
    console.error('❌ Error upserting user:', error.message || error);
    return null;
  }
  console.log("✅ User upserted successfully");
  return data;
};

export const syncUsers = async () => {
  console.log("📥 Loading users from Supabase...");
  const { data, error } = await supabase.from('users').select('*');
  if (error) {
    console.error('❌ Error fetching users:', error);
    return [];
  }
  console.log(`✅ Loaded ${data.length} users`);
  return data;
};

export const deleteUserFromDb = async (userId) => {
  console.log("🗑️ Deleting user from Supabase:", userId);
  const { data, error } = await supabase.from('users')
    .delete()
    .eq('uid', userId);
  if (error) {
    console.error('❌ Error deleting user:', error);
    return null;
  }
  console.log("✅ User deleted");
  return data;
};

// ═══════════════════════════════════════════════════════════════════════════════
// BOOKINGS FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const addBookingToDb = async (booking) => {
  console.log("📤 Saving booking to Supabase:", booking.id);
  console.log("🔍 Booking details:", booking);
  const payload = {
    booking_id: booking.id,
    user_id: booking.userId,
    name: booking.name,
    mobile: booking.mobile,
    address: booking.address,
    state: booking.state,
    city: booking.city,
    service: booking.service,
    service_icon: booking.serviceIcon,
    service_color: booking.serviceColor,
    datetime: booking.datetime,
    date: booking.date,
    time: booking.time,
    meridiem: booking.meridiem,
    days: String(booking.days), // Ensure days is a string for database TEXT column
    status: booking.status,
    amount: booking.amount
  };
  if (booking.desc !== undefined && booking.desc !== null) payload.desc = booking.desc;

  console.log("📋 Payload being sent to database:", payload);
  let { data, error } = await safeInsert('bookings', payload);

  // If FK violation on user_id, retry without user_id (nullable column fallback)
  if (error) {
    const msg = (error.message || error.details || '').toString();
    const isFkError = msg.includes('foreign key') || msg.includes('fk_bookings_user_id') || msg.includes('violates foreign key constraint');
    if (isFkError) {
      console.warn('⚠️ FK constraint on user_id — retrying without user_id...');
      const fallbackPayload = { ...payload };
      delete fallbackPayload.user_id;
      const retry = await safeInsert('bookings', fallbackPayload);
      data = retry.data;
      error = retry.error;
    }
  }

  if (error) {
    console.error('❌ Error adding booking:', error.message || error);
    console.error('📋 Full error details:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
    console.error('📋 Payload that failed:', payload);
    return null;
  }
  console.log("✅ Booking saved successfully to database");
  console.log("📤 Database response:", data);
  return data;
};

export const syncBookings = async () => {
  console.log("📥 Loading bookings from Supabase...");
  const { data, error } = await supabase.from('bookings').select('*');
  if (error) {
    console.error('❌ Error fetching bookings:', error);
    return [];
  }
  console.log(`✅ Loaded ${data.length} bookings`);
  return data;
};

export const updateBookingStatusInDb = async (bookingId, newStatus) => {
  console.log("🔄 Updating booking status:", bookingId, "→", newStatus);
  const { data, error } = await supabase.from('bookings')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('booking_id', bookingId);
  if (error) {
    console.error('❌ Error updating booking:', error);
    return null;
  }
  console.log("✅ Booking updated");
  return data;
};

export const deleteBookingFromDb = async (bookingId) => {
  console.log("🗑️ Deleting booking from Supabase:", bookingId);
  const { data, error } = await supabase.from('bookings')
    .delete()
    .eq('booking_id', bookingId);
  if (error) {
    console.error('❌ Error deleting booking:', error);
    return null;
  }
  console.log("✅ Booking deleted");
  return data;
};

// ═══════════════════════════════════════════════════════════════════════════════
// SERVICES FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const addServiceToDb = async (service) => {
  console.log("📤 Saving service to Supabase:", service.name);
  const payload = {
    service_id: service.id,
    name: service.name,
    icon: service.icon,
    base: service.base,
    color: service.color
  };
  if (service.desc !== undefined) payload.desc = service.desc;

  const { data, error } = await safeInsert('services', payload);
  if (error) {
    console.error('❌ Error adding service:', error.message || error);
    return null;
  }
  console.log("✅ Service saved");
  return data;
};

export const syncServices = async () => {
  console.log("📥 Loading services from Supabase...");
  const { data, error } = await supabase.from('services').select('*');
  if (error) {
    console.error('❌ Error fetching services:', error);
    return [];
  }
  console.log(`✅ Loaded ${data.length} services`);
  return data;
};

export const deleteServiceFromDb = async (serviceId) => {
  console.log("🗑️ Deleting service from Supabase:", serviceId);
  const { data, error } = await supabase.from('services')
    .delete()
    .eq('service_id', serviceId);
  if (error) {
    console.error('❌ Error deleting service:', error);
    return null;
  }
  console.log("✅ Service deleted");
  return data;
};

// ═══════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const addNotificationToDb = async (notification) => {
  console.log("📤 Saving notification to Supabase");
  const payload = {
    notif_id: notification.id,
    booking_id: notification.bookingId,
    user_id: notification.userId,
    action: notification.action,
    message: notification.message,
    read: notification.read || false
  };
  const { data, error } = await safeInsert('notifications', payload);
  if (error) {
    console.error('❌ Error adding notification:', error.message || error);
    return null;
  }
  console.log("✅ Notification saved");
  return data;
};

export const syncNotifications = async () => {
  console.log("📥 Loading notifications from Supabase...");
  const { data, error } = await supabase.from('notifications').select('*');
  if (error) {
    console.error('❌ Error fetching notifications:', error);
    return [];
  }
  console.log(`✅ Loaded ${data.length} notifications`);
  return data;
};

export const markNotificationReadInDb = async (notificationId) => {
  const { data, error } = await supabase.from('notifications')
    .update({ read: true })
    .eq('notif_id', notificationId);
  if (error) {
    console.error('❌ Error updating notification:', error);
    return null;
  }
  return data;
};

export const deleteNotificationFromDb = async (notificationId) => {
  const { data, error } = await supabase.from('notifications')
    .delete()
    .eq('notif_id', notificationId);
  if (error) {
    console.error('❌ Error deleting notification:', error);
    return null;
  }
  return data;
};

// ═══════════════════════════════════════════════════════════════════════════════
// REVIEWS FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const addReviewToDb = async (review) => {
  console.log("📤 Saving review to Supabase:", review.id);
  const payload = {
    review_id: review.id,
    booking_id: review.bookingId,
    service_id: review.serviceId,
    user_id: review.userId,
    provider_id: review.providerId,
    rating: review.rating,
    comment: review.comment || '',
    helpful_count: 0
  };
  
  const { data, error } = await safeInsert('reviews', payload);
  if (error) {
    console.error('❌ Error adding review:', error.message || error);
    return null;
  }
  console.log("✅ Review saved");
  return data;
};

export const syncReviews = async () => {
  console.log("📥 Loading reviews from Supabase...");
  const { data, error } = await supabase.from('reviews').select('*');
  if (error) {
    console.error('❌ Error fetching reviews:', error);
    return [];
  }
  console.log(`✅ Loaded ${data.length} reviews`);
  return data;
};

export const getReviewsByService = async (serviceId) => {
  console.log("📥 Loading reviews for service:", serviceId);
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('service_id', serviceId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('❌ Error fetching reviews:', error);
    return [];
  }
  return data;
};

export const getReviewsByProvider = async (providerId) => {
  console.log("📥 Loading reviews for provider:", providerId);
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('provider_id', providerId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('❌ Error fetching reviews:', error);
    return [];
  }
  return data;
};

export const getReviewsByUser = async (userId) => {
  console.log("📥 Loading reviews by user:", userId);
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('❌ Error fetching reviews:', error);
    return [];
  }
  return data;
};

export const deleteReviewFromDb = async (reviewId) => {
  console.log("🗑️ Deleting review from Supabase:", reviewId);
  const { data, error } = await supabase.from('reviews')
    .delete()
    .eq('review_id', reviewId);
  if (error) {
    console.error('❌ Error deleting review:', error);
    return null;
  }
  console.log("✅ Review deleted");
  return data;
};

export const updateReviewHelpfulCount = async (reviewId, count) => {
  console.log("🔄 Updating review helpful count:", reviewId);
  const { data, error } = await supabase.from('reviews')
    .update({ helpful_count: count })
    .eq('review_id', reviewId);
  if (error) {
    console.error('❌ Error updating review:', error);
    return null;
  }
  return data;
};

// Mark booking as reviewed
export const markBookingAsReviewed = async (bookingId) => {
  console.log("🔄 Marking booking as reviewed:", bookingId);
  const { data, error } = await supabase.from('bookings')
    .update({ reviewed: true })
    .eq('booking_id', bookingId);
  if (error) {
    console.error('❌ Error updating booking review status:', error);
    return null;
  }
  return data;
};

// ═══════════════════════════════════════════════════════════════════════════════
// AUTHENTICATION FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

// Get current session
export const getCurrentSession = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('❌ Error getting session:', error);
      return null;
    }
    return data.session;
  } catch (err) {
    console.error('❌ Error in getCurrentSession:', err);
    return null;
  }
};

// Get current user
export const getCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.error('❌ Error getting user:', error);
      return null;
    }
    return data.user;
  } catch (err) {
    console.error('❌ Error in getCurrentUser:', err);
    return null;
  }
};

// Sign out user
export const signOutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('❌ Error signing out:', error);
      return false;
    }
    console.log('✅ User signed out successfully');
    return true;
  } catch (err) {
    console.error('❌ Error in signOutUser:', err);
    return false;
  }
};

// Set up auth state listener
let authListenerCallbacks = [];

export const onAuthStateChange = (callback) => {
  // Add callback to list
  authListenerCallbacks.push(callback);
  
  // Set up the listener if not already set up
  const unsubscribe = supabase.auth.onAuthStateChange((event, session) => {
    console.log('🔐 Auth state changed:', event, session?.user?.email || 'No user');
    // Call all registered callbacks
    authListenerCallbacks.forEach(cb => cb(event, session));
  });
  
  return unsubscribe;
};

// Clear auth listener callbacks (for cleanup)
export const clearAuthListeners = () => {
  authListenerCallbacks = [];
};
