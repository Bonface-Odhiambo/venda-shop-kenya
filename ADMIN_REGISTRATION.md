# Admin Registration System

This system ensures that only one admin account can exist and provides a secure way to set up the initial admin user.

## How it works:

### 1. **Route Protection**

- `/register-admin` is only accessible when no admin users exist in the database
- If any admin user exists, the route automatically redirects to the home page

### 2. **Admin Registration Banner**

- A purple banner appears at the top of all non-admin pages when no admin exists
- The banner includes a "Register Admin" button that links to `/register-admin`
- Users can dismiss the banner, and it won't show again (stored in localStorage)

### 3. **Registration Process**

- Server-side validation ensures no admin exists before allowing registration
- Uses Better Auth for secure user creation and password hashing
- Automatically sets the user role to `ADMIN` and marks email as verified
- Provides user feedback via toast notifications

### 4. **Security Features**

- Only allows registration when admin count is exactly 0
- Double-checks admin existence before creating account
- Handles duplicate email errors gracefully
- Auto-redirects to admin dashboard after successful registration

## Usage:

1. When the platform is first set up, visit any page to see the admin registration banner
2. Click "Register Admin" or navigate to `/register-admin`
3. Fill out the registration form with:
   - Full name
   - Email address
   - Password (minimum 8 characters)
   - Password confirmation
4. Submit the form to create the admin account
5. After successful registration, you'll be redirected to the admin dashboard

## Technical Details:

### Files Created:

- `app/register-admin/page.tsx` - Main registration page with server-side admin check
- `app/register-admin/_components/register-admin-form.tsx` - Registration form component
- `app/register-admin/_actions/register.ts` - Server actions for admin registration
- `app/api/admin-status/route.ts` - API endpoint to check admin existence
- `components/admin-registration-banner.tsx` - Banner component for non-admin pages

### Key Features:

- ✅ Server-side validation and protection
- ✅ Client-side form validation
- ✅ Loading states and error handling
- ✅ Toast notifications for user feedback
- ✅ Automatic redirects based on admin status
- ✅ Dismissible banner with localStorage persistence

### Database Integration:

- Uses Prisma to check and create admin users
- Integrates with Better Auth for secure authentication
- Updates user role to 'ADMIN' after account creation
