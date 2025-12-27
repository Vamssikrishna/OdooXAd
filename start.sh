#!/bin/bash

echo "Starting GearGuard Application..."
echo ""

# Check if MongoDB is running
if pgrep -x "mongod" > /dev/null; then
    echo "✓ MongoDB is running"
else
    echo "⚠ WARNING: MongoDB might not be running. Please start it manually."
    echo ""
fi

# Start Backend
echo "Starting Backend Server..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 3

# Start Frontend
echo "Starting Frontend Application..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "✓ Application is starting!"
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait

