@echo off
setlocal enabledelayedexpansion
title Tekri Sarkar Jyotish (TSJ 9.0) — One-Click Android APK Builder

echo ============================================================================
echo   TEKRI SARKAR JYOTISH (TSJ 9.0) — 100%% OFFLINE ANDROID APK BUILDER
echo ============================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found! Install Node.js 18+ LTS from https://nodejs.org/
  pause
  exit /b 1
)

where java >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Java JDK 17+ not found! Install Android Studio or Adoptium JDK 17.
  pause
  exit /b 1
)

echo [1/4] Installing Capacitor dependencies (npm install)...
call npm.cmd install
if errorlevel 1 (
  echo [ERROR] npm install failed. Check internet connection and try again.
  pause
  exit /b 1
)

if not exist "android" (
  echo.
  echo [2/4] Adding Android platform (npx cap add android)...
  call npx.cmd cap add android
  if errorlevel 1 (
    echo [ERROR] cap add android failed.
    pause
    exit /b 1
  )
) else (
  echo.
  echo [2/4] Android platform folder already exists — skipping cap add.
)

echo.
echo [3/4] Syncing TSJ 9.0 offline web assets into Android project (npx cap sync android)...
call npx.cmd cap sync android
if errorlevel 1 (
  echo [ERROR] cap sync android failed.
  pause
  exit /b 1
)

echo.
echo [4/4] Building Debug APK with Gradle (gradlew.bat assembleDebug)...
pushd android
call gradlew.bat assembleDebug
set BUILD_ERR=%ERRORLEVEL%
popd

if not "%BUILD_ERR%"=="0" (
  echo.
  echo [ERROR] Gradle build failed. Make sure Android Studio + Android SDK Platform 34 are installed
  echo         and ANDROID_HOME is set. You can also run: npx.cmd cap open android
  pause
  exit /b 1
)

echo.
echo ============================================================================
echo   BUILD SUCCESSFUL! Your 100%% Offline TSJ 9.0 Android APK is ready at:
echo   android\app\build\outputs\apk\debug\app-debug.apk
echo ============================================================================
echo.
pause
