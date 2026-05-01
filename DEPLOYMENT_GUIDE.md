# SmartCampus Deployment & Publishing Guide

This guide outlines the step-by-step process to take your **SmartCampus** application from this development environment to a live production app and a downloadable Android APK.

## 🚀 How to Export Your Code
To get the ZIP file of this project:
1. Click on the **Settings** (gear icon) in the top right of the AI Studio Build interface.
2. Select **Export to ZIP**.
3. Save the file to your computer and extract it.

---

## 📅 Day-by-Day Implementation Plan

### Day 1: Local Environment Setup
*   **Install Node.js:** Download and install the LTS version from [nodejs.org](https://nodejs.org/).
*   **Install Git:** Set up version control.
*   **Extract Project:** Open the extracted ZIP folder in **VS Code**.
*   **Install Dependencies:** Run `npm install` in your terminal.
*   **Command:** `npm install`

### Day 2: Firebase Production Setup
*   **Create Firebase Project:** Go to the [Firebase Console](https://console.firebase.google.com/).
*   **Enable Services:** Enable **Authentication** (Google Provider) and **Cloud Firestore**.
*   **Update Config:** Replace the contents of `src/firebase-applet-config.json` with your new production credentials.
*   **Deploy Rules:** Copy the rules from `firestore.rules` in this project to your Firebase Console.

### Day 3: Branding & Customization
*   **Update Metadata:** Change the app name and description in `package.json` and `index.html`.
*   **Assets:** Replace placeholder logos in the `public/` folder with your own icons.
*   **Test Locally:** Run the app on your computer to ensure everything works.
*   **Command:** `npm run dev`

### Day 4: Mobile Framework Integration (Capacitor)
To turn this web app into an Android app, we use **Capacitor**.
*   **Install Capacitor:** `npm install @capacitor/core @capacitor/cli`
*   **Initialize:** `npx cap init` (Follow the prompts for App Name and ID).
*   **Add Android Platform:** `npm install @capacitor/android` and then `npx cap add android`.
*   **Command:** `npm run build && npx cap add android`

### Day 5: Mobile Debugging on Your Phone
*   **Enable Developer Options:** On your Android phone, go to *Settings > About Phone* and tap "Build Number" 7 times.
*   **USB Debugging:** Enable "USB Debugging" in *Developer Options*.
*   **Connect Phone:** Plug your phone into your PC via USB.
*   **Run on Device:** Open the project in **Android Studio** via `npx cap open android`.
*   **Debug via Chrome:** Open Chrome on your PC and go to `chrome://inspect/#devices` to see your phone's console logs.

### Day 6: Production Build & Optimization
*   **Minification:** Ensure your build is optimized for production.
*   **Security Check:** Double-check Firestore rules to ensure data is private.
*   **Command:** `npm run build && npx cap copy`

### Day 7: APK Generation & Publishing
*   **Generate Signed APK:** In Android Studio, go to *Build > Generate Signed Bundle / APK*.
*   **Create KeyStore:** Follow the wizard to create a secure key for your app.
*   **Build APK:** Select "Release" and "V2 (Full APK Signature)".
*   **Install:** Transfer the `.apk` file to your phone and install it!

---

## 🛠️ Essential Commands Reference

| Task | Command |
| :--- | :--- |
| Install all libraries | `npm install` |
| Start local dev server | `npm run dev` |
| Build for production | `npm run build` |
| Add Android support | `npx cap add android` |
| Sync web code to Android | `npx cap copy` |
| Open Android Studio | `npx cap open android` |

---

## 📱 Mobile Debugging Process (Detailed)

1.  **Connect:** Connect your phone to your computer using a high-quality USB cable.
2.  **Trust:** Accept the "Allow USB Debugging?" prompt on your phone screen.
3.  **Run:** In Android Studio, click the green **Play** button to install the app on your phone.
4.  **Inspect:**
    *   Open **Google Chrome** on your computer.
    *   Type `chrome://inspect/#devices` in the address bar.
    *   Find your device and click **Inspect** under the SmartCampus app entry.
    *   You can now see the **Console**, **Network**, and **Elements** tabs just like on a PC!

---

## ⚠️ Critical Notes for Going Live
*   **Authorized Domains:** In Firebase Console > Authentication > Settings, add your production URL to the "Authorized Domains" list.
*   **Google Auth:** Ensure you've added your **SHA-1 fingerprint** from Android Studio to your Firebase project settings, or Google Login will fail on the APK.
