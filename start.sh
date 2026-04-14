#!/bin/bash

echo ""
echo " QuizBloom — Starting up..."
echo ""

# Install backend deps if needed
if [ ! -d "backend/node_modules" ]; then
  echo " Installing backend dependencies..."
  cd backend && npm install && cd ..
fi

# Install frontend deps if needed
if [ ! -d "frontend/node_modules" ]; then
  echo " Installing frontend dependencies..."
  cd frontend && npm install && cd ..
fi

echo ""
echo " Starting QuizBloom..."
echo "   Backend  → http://localhost:5000"
echo "   Frontend → http://localhost:5173"
echo ""

# Start both servers
(cd backend && npm run dev) &
(cd frontend && npm run dev) &

wait
