#!/bin/bash
# Installation script for File Unlock Info

set -e

echo "🔓 Installing File Unlock Info..."
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm is not installed"
    echo "   Please install Node.js and npm first:"
    echo "   https://nodejs.org/"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Run this script from the project directory"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Make scripts executable
echo "🔧 Making scripts executable..."
chmod +x cli.js test.js lib/detector.js

# Link globally
echo "🔗 Linking globally..."
npm link

echo ""
echo "✅ Installation complete!"
echo ""
echo "📝 Usage:"
echo "   unlock-info <path>"
echo "   whatsopen <path>"
echo ""
echo "📚 Examples:"
echo "   unlock-info ~/Documents/MyFolder"
echo "   whatsopen /var/log/app.log"
echo "   unlock-info . --json"
echo ""
echo "🧪 Run tests:"
echo "   npm test"
echo ""
echo "📖 See USAGE.md for more examples"
echo ""
