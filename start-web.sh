#!/bin/bash

# Crystal Web Server Startup Script

echo "🚀 Starting Crystal Web Server..."

# Start the backend server
cd web-server
echo "📦 Installing backend dependencies..."
npm install

echo "🔧 Building backend..."
npm run build

echo "🌐 Starting backend server..."
npm run start &
BACKEND_PID=$!

# Start the frontend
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
echo "Press Ctrl+C to stop both servers"

# Wait for interrupt
trap "echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait