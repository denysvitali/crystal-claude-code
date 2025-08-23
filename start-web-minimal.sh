#!/bin/bash

# Crystal Web Server Startup Script (Minimal Version)

echo "🚀 Starting Crystal Web Server (Minimal)..."

# Start the minimal backend server
cd web-server-minimal
echo "📦 Installing backend dependencies..."
npm install

echo "🔧 Building backend..."
npm run build

echo "🌐 Starting backend server..."
npm start &
BACKEND_PID=$!

# Start the web frontend
cd ../web-frontend
echo "📦 Installing frontend dependencies..."
npm install

echo "🎨 Starting frontend dev server..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Crystal Web Server is starting up..."
echo "🌐 Backend: http://localhost:3001"
echo "🎨 Frontend: http://localhost:5173"
echo ""
echo "🔍 Test the API:"
echo "  curl http://localhost:3001/api/health"
echo "  curl http://localhost:3001/api/projects"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for interrupt
trap "echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait