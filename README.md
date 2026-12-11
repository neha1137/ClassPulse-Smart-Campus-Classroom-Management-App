<<<<<<< HEAD
# ClassPulse – Android app (JavaScript + Capacitor)

This project converts the supplied single-file React/HTML application into a Vite + React project that can be packaged for Android with Capacitor.

## Demo login accounts

Select the matching role on the login screen:

| Role | Login ID | Password |
|---|---|---|
| Student | `student01` | `12345678` |
| Teacher | `teacher01` | `12345678` |
| Admin | `admin01` | `12345678` |

The demo credentials are stored in the frontend. This is only suitable for classroom demonstration. Do not use this authentication method for real student or staff data.

## Role permissions

- Student: Student Live, Weekly Grid, Campus Map
- Teacher: Weekly Grid, Campus Map, Teacher Check-In
- Admin: all five sections, including Admin Setup

The existing timetable, map, GPS check-in, class editor and LocalStorage data logic have been retained in `src/App.jsx`. The new login screen asks users to choose a role, then validates that role's demo ID and the shared password. The mobile layout includes a role-filtered bottom navigation bar.

## Requirements

- Node.js LTS (18 or newer recommended)
- Android Studio
- Android SDK and a configured Android emulator or USB-debugging-enabled phone

## Run in a browser first

Open a terminal in this folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Test all three roles before creating the APK.

## Create the Android project

Run these commands in order:

```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio will open. Wait for Gradle sync to finish, then use **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

For a release APK, use **Build > Generate Signed Bundle / APK > APK** and create a signing key. Keep that key safe.

## After changing the JavaScript or CSS

Run:

```bash
npm run build
npx cap sync android
```

Then run the app again from Android Studio.

## Important notes

1. The existing app uses browser LocalStorage. Data is stored on the device and is not synchronized between different phones.
2. Campus map tiles are loaded from OpenStreetMap and need internet access.
3. GPS check-in uses the Capacitor Geolocation plugin. Android will request location permission when the teacher uses live GPS. Test this prompt on a real Android phone.
4. This starter package contains the web source and Capacitor configuration. The native `android/` project is generated locally by `npx cap add android` after dependencies are installed.
5. The original HTML included browser CDN scripts for React, Babel, Tailwind and Leaflet. React, Leaflet, Tailwind and Capacitor Geolocation are now project dependencies and bundled during the production build. Google Fonts remain an optional online font resource; system font fallbacks are defined.
6. Review the original campus data and test all map markers, check-in flows and admin editing before deployment.
=======
# ClassPulse-Smart-Campus-Classroom-Management-App
>>>>>>> bca9e8d0410e1b18eab3d0ae27ea313e0bb7d7bf
