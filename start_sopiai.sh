#!/bin/bash

# SOPIAI v1.0.2 Startup Script
echo "🚀 Starting SOPIAI v1.0.2 - Revolutionary AI Student Tool"
echo "=========================================================="

# Check if required files exist
if [ ! -f "app.py" ]; then
    echo "❌ Error: app.py not found!"
    exit 1
fi

if [ ! -f "templates/index.html" ]; then
    echo "❌ Error: templates/index.html not found!"
    exit 1
fi

# Create data directory if it doesn't exist
mkdir -p data

# Check for .env file
if [ ! -f ".env" ]; then
    echo "⚠️  Warning: .env file not found. Creating default..."
    cat > .env << EOF
SECRET_KEY=sopiai-secret-key-v1.0.2
OPENROUTER_API_KEY=your-openrouter-api-key-here
FLASK_ENV=development
FLASK_DEBUG=True
EOF
    echo "✅ Default .env file created. Please add your OpenRouter API key!"
fi

# Check Python and required packages
echo "🔍 Checking dependencies..."

python3 -c "import flask, flask_cors, requests, dotenv" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "📦 Installing required Python packages..."
    pip install flask==2.3.2 flask-cors==4.0.0 requests==2.31.0 python-dotenv==1.0.0
fi

echo "✅ All dependencies satisfied!"
echo ""
echo "🌟 SOPIAI v1.0.2 Features:"
echo "   • 20 Comprehensive AI-powered features"  
echo "   • Futuristic 3D interface with virtual assistant"
echo "   • Advanced search, content creation, and code generation"
echo "   • Community features and gamification system"
echo "   • Fully responsive and accessible design"
echo ""
echo "🔑 Remember to set your OpenRouter API key in .env file for AI features!"
echo ""
echo "🚀 Starting Flask server..."
echo "📱 Access SOPIAI at: http://localhost:5000"
echo "⏹️  Press Ctrl+C to stop the server"
echo ""

# Start the Flask application
python3 app.py