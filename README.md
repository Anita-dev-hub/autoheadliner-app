# autoheadliner-app
Built with React Native, Expo and JavaScript.

# Application Name: AutoRoof
AutoRoof is a mobile application designed to help users easily explore, manage, and request automotive roof-related services. 

## Android APK
[Download AutoRoof APK](https://expo.dev/accounts/anitaboncheva/projects/autoroof/builds/999370a7-5626-4e3c-a777-93b2ff6c9bd8)


# Application Category / Topic: Automotive Services 

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

# User Access & Permissions

Guest (Not Authenticated):
 - Access to public application screens.
 - Browse available automotive services and their details.
 - Authentication is required for account-related functionality.

 Authenticated User:
 - Access the service request flow.

# Authentication & Session Handling
Authentication is managed by Supabase Auth.
Users can sign in or register using email and password.
On logout, the Supabase session is terminated.
Session Persistence.
Automatic session restoration is handled by the Supabase client when the application restarts.

# Navigation Structure
Home screen
Services
Service details
New service request

# List → Details Flow
List / Overview Screen
 - The Services screen displays automotive services retrieved from the Supabase database.
Details Screen 

# Data Source & Backend
 Real backend – Supabase.
 - PostgreSQL database
 - Authentication
 - Storage
 - Row Level Security (RLS)
 - Backend functions 

# Data Operations (CRUD)
 Read (GET)
  - Retrieve available services from Supabase.
  - Retrieve the authenticated user's profile.

 Create (POST)
  - Service requests are handled through the request creation    flow.
  - User registration is handled by Supabase Auth.
  - User profiles are created through the configured database trigger.

 Update / Delete (Mutation)
  - Profile and account-related changes depend on the configured database permissions.
  - MFA factors can be enrolled, verified and removed through Supabase Auth.

# Forms & Validation
Forms:
- Login form
- Registration form
- Password recovery form
- Password reset form
- MFA verification form
- MFA setup form
- Service request form
Validation Rules:
- Email: required and must have a valid email format.
- Password
- Phone number

# Native Device Features
 - Image Picker dependency is included in the project.
 - Native device image selection is subject to verification in the request or profile flow.

# Typical User Flow
- The user opens AutoRoof.
- The user browses the available automotive services.
- The user selects a service and views its details.
- The user signs in or registers when authentication is required.
- The user proceeds to the service request flow.

# Error & Edge Case Handling
Authentication Errors. Invalid credentials and failed authentication attempts are handled by the authentication screens.
Network or Data Errors
Supabase query errors are checked and handled by the application logic.
Empty or Missing Data States

# Technology Stack
- React Native
- Expo
- Expo Router
- Supabase
- PostgreSQL
- JavaScript
