# Google Authentication - Quick Setup Checklist

## Quick Start (5 minutes)

### 1. Get Google OAuth Credentials ✓

- [ ] Go to [Google Cloud Console](https://console.cloud.google.com)
- [ ] Create a new project called "FixQuick"
- [ ] Enable Google OAuth 2.0
- [ ] Create OAuth 2.0 Client ID (Web application)
- [ ] Add authorized origins: `http://localhost:3000`
- [ ] Add authorized redirect URI: `http://localhost:3000/?auth=callback`
- [ ] **Copy your Client ID** (you'll need this)

### 2. Configure Supabase ✓

- [ ] Go to your Supabase project dashboard
- [ ] Navigate to Authentication > Providers
- [ ] Enable Google provider
- [ ] Paste your Google Client ID
- [ ] Go to Authentication > URL Configuration
- [ ] Add redirect URL: `http://localhost:3000/?auth=callback`
- [ ] Save

### 3. Set Environment Variables ✓

- [ ] Create `.env.local` file in the project root
- [ ] Add:
  ```
  REACT_APP_SUPABASE_URL=your_supabase_url_here
  REACT_APP_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key_here
  ```
- [ ] Get these values from Supabase > Settings > API

### 4. Test It ✓

- [ ] Run `npm start`
- [ ] Click "Sign in with Google" on login page
- [ ] Sign in with your Google account
- [ ] You should be logged in and redirected to dashboard

### 5. Production (Optional) ✓

- [ ] Add your production domain to Google OAuth origins
- [ ] Update Supabase redirect URIs for production
- [ ] Update environment variables for production
- [ ] Deploy with `npm run build`

## What Was Added

### New Features
✅ Google Sign-In button on login page
✅ Automatic user profile creation from Google account
✅ Session persistence after OAuth redirect
✅ Automatic logout support

### New Functions in supabaseClient.js
- `onAuthStateChange(callback)` - Listens for auth changes
- `getCurrentUser()` - Gets current authenticated user
- `getCurrentSession()` - Gets current session
- `signOutUser()` - Signs out the user

### Updated Components
- **App.js**: Added auth state listener for OAuth redirect handling
- **LoginPage**: Improved Google sign-in with better error handling
- **LogoutButton**: Now signs out from Supabase

## Need Help?

See [GOOGLE_AUTH_SETUP.md](./GOOGLE_AUTH_SETUP.md) for detailed instructions.

Common issues and solutions are included in the detailed guide.

## Code Changes Summary

### 1. New Imports in App.js
```javascript
import { ..., onAuthStateChange, getCurrentUser, getCurrentSession, signOutUser } from './supabaseClient';
```

### 2. New useEffect for Auth Listener
```javascript
useEffect(() => {
  const unsubscribe = onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') {
      // User signed in - create/update profile and redirect
    } else if (event === 'SIGNED_OUT') {
      // User signed out - clear local state
    }
  });
  return () => unsubscribe?.();
}, []);
```

### 3. Updated handleLogout
```javascript
const handleLogout = async () => {
  await signOutUser(); // Sign out from Supabase
  // Clear local state...
};
```

### 4. Improved handleGoogleSignIn
```javascript
const handleGoogleSignIn = async () => {
  // Better error handling and user feedback
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + '/?auth=callback' }
  });
  // Handle redirect...
};
```

## What Happens When User Signs In

1. User clicks "Sign in with Google"
2. Redirected to Google login page
3. User signs in with their Google account
4. Redirected back to FixQuick with auth code
5. Supabase exchanges code for session
6. `onAuthStateChange` listener fires
7. App checks if user exists in database
8. If new: Creates user profile automatically
9. If existing: Logs in the user
10. Redirects to dashboard

## Testing Locally

```bash
# Make sure .env.local is set up
npm start

# Go to http://localhost:3000
# Click Login
# Click "Sign in with Google"
# Follow Google sign-in process
# Should be redirected to dashboard
```

---

**Version**: 1.0
**Date**: April 2026
