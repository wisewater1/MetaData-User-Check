#!/bin/bash

# Quick start script for Metadata API Backend

echo "🚀 Starting Metadata API Backend..."

# Check if Crystal is installed
if ! command -v crystal &> /dev/null; then
    echo "❌ Crystal is not installed. Please install it from https://crystal-lang.org/install/"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
shards install

# Build and run
echo "🔨 Building and starting server..."
crystal run src/metadata_api.cr

