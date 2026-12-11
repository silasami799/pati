# 🐾 DostiGo – Pet Care App

DostiGo is a mobile app for pet owners in Türkiye. It keeps your pet's daily care, health records and reminders in one place.

Website: https://dostigo.netlify.app
Google Play: closed testing in progress

## Features

- **Pet profiles:** create and manage profiles for each of your pets.
- **Vaccination tracking:** record vaccine dates and see upcoming ones.
- **Vet visits and health records:** keep appointments, medicines and notes together.
- **Food tracking:** track food information and feeding routines.
- **Smart notifications:** reminders for important care activities.
- **Accounts:** sign up, sign in and delete your account from inside the app.
- **Premium (coming soon):** more pets, an ad-free experience and extra benefits.
- **DostiGo AI (coming soon):** an assistant for pet care questions.
- **Store (coming soon):** food, toys and care products.

## Tech Stack

- React Native with Expo (SDK 58) and expo-router
- TypeScript
- Supabase (authentication, database, Edge Functions)
- Local SQLite storage for pet data, photos and documents
- Expo Notifications
- EAS Build for Android releases

## Project Structure

    src/app          screens and navigation (expo-router)
    src/components   shared UI components
    src/shop         store, cart and payment logic
    src/config.ts    app settings and feature flags
    src/colors.ts    brand colors
    supabase         Edge Functions and SQL migrations
    site             website and legal pages
    play-store       Google Play listing assets and texts

## Getting Started

Clone the repository:

    git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
    cd YOUR_REPO

Install dependencies:

    npm install

Create a file named .env in the project root and add your own Supabase values:

    EXPO_PUBLIC_SUPABASE_URL=your-project-url
    EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

Start the Expo development server:

    npx expo start

The .env file is not committed to the repository. Never share secret keys.

## Building

Android builds are made with EAS:

    eas build -p android --profile preview
    eas build -p android --profile production

The preview profile creates an APK for testing. The production profile creates an AAB for Google Play.

## Project Status

DostiGo is in closed testing on Google Play. Next steps: AI assistant, English language support, ads, Premium subscriptions and the store.

## Legal

Privacy policy, terms of use, refund policy and distance sales agreement are on the website: https://dostigo.netlify.app

## Developer

Developed by Sıla Sami as an independent mobile app project.
Contact: sila.sami@outlook.com

---

DostiGo – Making pet care easier, one paw at a time. 🐾