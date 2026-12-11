# ClassPulse - Smart Campus Classroom Management App

## 1. Project Overview

**ClassPulse** is an Android-based campus classroom management application designed to make academic activities and campus information easier to access for students, teachers, and administrators.

The application provides features such as live classroom information, weekly timetables, campus navigation, teacher attendance check-in, and administrative management through a simple, role-based interface.

The project is developed using JavaScript, React, and Capacitor, allowing a web-based application to run as a native Android app.

## 2. Objectives

- Provide students with easy access to classroom and timetable information.
- Help teachers perform attendance check-ins using GPS location.
- Provide campus navigation through an interactive map.
- Allow administrators to manage timetable and academic information.
- Separate application features according to user roles.
- Create a mobile-friendly interface for convenient campus usage.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Application structure |
| CSS | Styling and responsive design |
| JavaScript | Application functionality |
| React.js | User interface and components |
| Capacitor | Convert the web application into an Android app |
| Leaflet.js | Interactive campus map |
| OpenStreetMap | Map data and tiles |
| Browser LocalStorage | Store application data locally |
| Android Studio | Android project management and APK building |
| Vite | Development server and production build |

## 4. Application Modules

### Student Module
- Student Live – View live classroom information.
- Course and Faculty Directory – Access course and faculty details.
- Weekly Grid – View the weekly timetable.
- Campus Map – Explore campus locations.

### Teacher Module
- Teacher Check-In – Mark attendance using GPS-based location verification.
- Weekly Grid – View the weekly timetable.
- Campus Map – Navigate campus locations.

### Admin Module
- Access all application sections.
- Manage timetable information.
- Update academic and faculty-related information.
- Access administrative setup features.

## 5. Login Details (Demo)

The application currently uses demonstration credentials.

| Role | Login ID | Password |
|---|---|---|
| Student | student01 | 12345678 |
| Teacher | teacher01 | 12345678 |
| Admin | admin01 | 12345678 |

Users must select their respective role before logging in.

**Note:** These are demonstration credentials. They are hardcoded for the prototype and are not intended for production authentication.

## 6. Application Workflow

1. Launch the ClassPulse application.
2. Select the required user role.
3. Enter the corresponding Login ID and password.
4. Access the dashboard based on the selected role.
5. Navigate through the available modules.
6. Use the logout option to exit the session.

## 7. Running the Project

### Prerequisites
- Node.js and npm
- Android Studio
- Android SDK
- Java Development Kit compatible with the Android Gradle Plugin

### Step 1: Install Dependencies

Open the project directory in Terminal and execute:

```bash
npm install
```

### Step 2: Build the Web Application

```bash
npm run build
```

### Step 3: Add Android Platform

Run this command only once:

```bash
npx cap add android
```

### Step 4: Synchronize the Android Project

```bash
npx cap sync android
```

### Step 5: Open Android Studio

```bash
npx cap open android
```

Wait for Gradle synchronization to complete.

### Step 6: Run the Application

- Create or connect an Android device.
- Select the device in Android Studio.
- Click the Run button.
- The ClassPulse application will launch on the selected device.

## 8. Generating the APK

To generate an Android APK:

1. Open the project in Android Studio.
2. Navigate to **Build**.
3. Select **Build Bundle(s) / APK(s)**.
4. Click **Build APK(s)**.
5. Wait for the build to complete.

The generated debug APK can be found at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## 9. Important Implementation Details

- **Role-Based Access:** Different users receive access to different application modules.
- **GPS Integration:** The Geolocation plugin is used for teacher check-in functionality.
- **Local Data Storage:** LocalStorage maintains application data on the device.
- **Interactive Maps:** Leaflet and OpenStreetMap provide campus navigation.
- **Mobile Compatibility:** Capacitor packages the React application into an Android application.

## 10. Current Limitations

- Login credentials are currently demonstration credentials.
- Data is stored locally and does not synchronize between multiple devices.
- Map functionality requires an internet connection.
- GPS check-in requires location permission and an appropriate device location signal.
- A centralized backend and database can be integrated in future versions.

## 11. Future Enhancements

- Backend integration with a centralized database.
- Secure authentication and role management.
- Real-time timetable and classroom updates.
- Cloud-based student and faculty information.
- Attendance history and reporting.
- Push notifications for academic announcements.
- Improved administrative controls.

## 12. Conclusion

ClassPulse demonstrates how a web-based campus management system can be converted into an Android application using React and Capacitor.

By combining classroom information, timetable management, GPS-based teacher check-in, campus navigation, and role-based access, the application provides a foundation for a more connected and efficient campus environment.

---

**Project Name:** ClassPulse  
**Platform:** Android  
**Development Approach:** JavaScript + React + Capacitor  
**IDE:** Android Studio  
**Project Type:** Campus Classroom Management Application
