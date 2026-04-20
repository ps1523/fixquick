# Google Authentication Setup Guide for FixQuick

This guide explains how to set up Google Sign-In with Supabase OAuth for the FixQuick application.

## Prerequisites

- Supabase project (https://supabase.com)
- Google Cloud Console project (https://console.cloud.google.com)
- Node.js and npm installed
- The FixQuick project with the updated authentication code

## Step 1: Set Up Google OAuth Credentials

### 1.1 Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click on the project dropdown at the top
3. Click "NEW PROJECT"
4. Enter "FixQuick" as the project name
5. Click "CREATE"
6. Wait for the project to be created

### 1.2 Enable OAuth 2.0

1. In the left sidebar, go to **APIs & Services** > **Credentials**
2. Click **+ CREATE CREDENTIALS** > **OAuth 2.0 Client ID**
3. If prompted, first configure the OAuth consent screen:
   - Click "CONFIGURE CONSENT SCREEN"
   - Select **External** for user type
   - Fill in the application name: "FixQuick"
   - Add your email for user support
   - Add scopes: `email`, `profile`, `openid`
   - Add test users (your email address)
   - Save and continue

### 1.3 Create OAuth 2.0 Client ID

1. Go back to **Credentials**
2. Click **+ CREATE CREDENTIALS** > **OAuth 2.0 Client ID**
3. Select **Web application**
4. Name it "FixQuick Web Client"
5. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - `https://[your-domain].com` (your production domain)
6. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/?auth=callback`
   - `https://[your-domain].com/?auth=callback`
   - `https://[your-supabase-project].supabase.co/auth/v1/callback`
7. Click "CREATE"
8. Copy your **Client ID** and keep it handy

## Step 2: Configure Supabase OAuth

### 2.1 Add Google Provider to Supabase

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **Google** in the list
4. Enable it by toggling the switch
5. Paste the **Client ID** you copied from Google Cloud Console
6. Click "Save"

### 2.2 Set Redirect URL in Supabase

1. In Supabase, go to **Authentication** > **URL Configuration**
2. Under "Redirect URLs", add:
   - `http://localhost:3000/?auth=callback` (for local development)
   - `https://[your-domain].com/?auth=callback` (for production)
3. Click "Save"

## Step 3: Configure Environment Variables

### 3.1 Create .env.local file

Create a `.env.local` file in the root of your FixQuick project:

```bash
# Supabase Configuration
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
```

### 3.2 Get Your Supabase Credentials

1. Go to your Supabase project dashboard
2. Click **Settings** > **API**
3. Copy your **Project URL** and paste it as `REACT_APP_SUPABASE_URL`
4. Copy the **Anon (public)** key and paste it as `REACT_APP_SUPABASE_PUBLISHABLE_KEY`
5. Save the file

## Step 4: Test Google Sign-In

### 4.1 Local Testing

1. Start the development server:
   ```bash
   npm start
   ```

2. Navigate to the login page
3. Click "Sign in with Google"
4. You'll be redirected to Google Sign-In
5. Sign in with your Google account
6. You'll be redirected back to the application
7. If successful, you'll be logged in and redirected to your dashboard

### 4.2 What Happens Behind the Scenes

1. **User clicks "Sign in with Google"** → Calls `handleGoogleSignIn()`
2. **Redirect to Google OAuth** → Supabase handles the OAuth flow
3. **User authenticates with Google** → Google redirects back to your app with an auth code
4. **Supabase exchanges the code for a session** → Session is created in Supabase
5. **Auth state listener triggers** → `onAuthStateChange()` event fires with `SIGNED_IN` event
6. **User is created or matched** → If new, a user record is created in the `users` table
7. **User is logged in locally** → Session is stored in localStorage
8. **User is redirected to dashboard** → User can start booking services

## Step 5: Production Deployment

### 5.1 Update Environment Variables

For production, update your `.env.local` or environment variables:

```bash
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
```

### 5.2 Update Redirect URIs

1. In Google Cloud Console:
   - Add your production domain to authorized JavaScript origins
   - Add your production redirect URIs

2. In Supabase:
   - Add your production redirect URIs to URL Configuration

### 5.3 Build and Deploy

```bash
npm run build
# Deploy your build folder to your hosting service
```

## Troubleshooting

### Error: "Redirect URI mismatch"

**Problem**: You get an error when signing in with Google
**Solution**: Make sure all redirect URIs match exactly between:
- Google Cloud Console
- Supabase URL Configuration
- Your application code

### Error: "CORS error"

**Problem**: CORS error in the browser console
**Solution**: 
1. Check that your domain is in Google Cloud Console authorized origins
2. Check that your Supabase URL is correct in environment variables

### User not created after sign-in

**Problem**: User signs in but doesn't appear in the database
**Solution**:
1. Check browser console for errors
2. Check Supabase logs under **Authentication** > **Logs**
3. Verify the user exists in Supabase `users` table

### Sign-in button doesn't work

**Problem**: Nothing happens when clicking the button
**Solution**:
1. Check browser console for JavaScript errors
2. Verify environment variables are set correctly
3. Check that Google OAuth is enabled in Supabase
4. Check that Client ID is correct in Supabase

## Code Implementation Details

### Auth Flow in the App

The application implements OAuth using the redirect flow:

1. **supabaseClient.js** - Contains auth functions:
   - `onAuthStateChange()` - Listens for auth state changes
   - `getCurrentUser()` - Gets current authenticated user
   - `signOutUser()` - Signs out the current user

2. **App.js** - Main authentication handling:
   - First `useEffect` loads data from Supabase
   - Second `useEffect` listens for auth state changes
   - `handleLogout()` signs out and clears local state

3. **LoginPage.jsx** - Login UI:
   - `handleGoogleSignIn()` initiates OAuth flow
   - Admin login for backend management

### Database Schema

User data is stored in the `users` table:
```sql
CREATE TABLE users (
  uid TEXT PRIMARY KEY,
  fname TEXT,
  lname TEXT,
  email TEXT UNIQUE,
  mobile TEXT,
  password TEXT,
  address TEXT,
  state TEXT,
  city TEXT,
  isAdmin BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Next Steps

1. **Implement Email Verification**: Add email verification after OAuth sign-up
2. **Add Profile Completion**: Redirect new OAuth users to complete their profile
3. **Add More OAuth Providers**: GitHub, Apple, etc.
4. **Add Multi-Factor Authentication**: For enhanced security

## Support

For issues with:
- **Supabase**: https://supabase.com/docs
- **Google OAuth**: https://developers.google.com/identity/protocols/oauth2
- **FixQuick**: Check the GitHub repository or contact the development team

---

**Last Updated**: April 2026
**Version**: 1.0
