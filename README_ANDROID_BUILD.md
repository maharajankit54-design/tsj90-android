# Tekri Sarkar Jyotish (TSJ 9.0) — Android CapacitorJS Build Guide

## Prerequisites on Windows
1. **Node.js 18+ LTS** (`node -v`)
2. **Java JDK 17** (bundled with Android Studio or Eclipse Temurin JDK 17)
3. **Android Studio** (with Android SDK Platform 34 & Build-Tools installed)

## Option A: One-Click Build (Recommended)
1. Extract `TSJ90_Android_Capacitor_Project.zip` to a short folder path (e.g. `D:\TSJ90_Android`).
2. Double-click **`build-apk.bat`**.
3. Your installable APK will be generated at:
   `android\app\build\outputs\apk\debug\app-debug.apk`

## Option B: Manual Windows PowerShell / CMD Commands
```powershell
cd D:\TSJ90_Android
npm.cmd install
npx.cmd cap add android
npx.cmd cap sync android
cd android
.\gradlew.bat assembleDebug
```

## Building a Signed Release APK (Android Studio)
```powershell
cd D:\TSJ90_Android
npx.cmd cap open android
```
In Android Studio: **Build → Generate Signed Bundle / APK → APK → Create/Select Keystore → Release**.

## What Is Included (100% Offline)
- All TSJ 9.0 UI modules (`www/*.js`, `www/*.css`)
- Bundled pure-JS Vedic astrology engines (`www/engine/tsj-browser-engines.js` + UMD Panchang, Bhava Siddhi v2, Special Points)
- All 12 offline JSON sutra, lesson, muhurta & granth databases (`www/data/*.json`) auto-cached into `IndexedDB`
- Complete 82-method `window.astroAPI` offline bridge (`www/tsj-android-bridge.js`)
- Dedicated Android portrait/landscape responsive CSS with slide-out drawer & safe-area insets (`www/tsj-mobile-responsive.css`)
