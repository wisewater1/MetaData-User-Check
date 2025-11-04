@echo off
REM Quick start script for Metadata API Backend (Windows)

echo 🚀 Starting Metadata API Backend...

REM Check if Crystal is installed
where crystal >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Crystal is not installed. Please install it from https://crystal-lang.org/install/
    exit /b 1
)

REM Install dependencies
echo 📦 Installing dependencies...
shards install

REM Build and run
echo 🔨 Building and starting server...
crystal run src/metadata_api.cr

