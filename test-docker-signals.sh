#!/bin/bash

# Usage: ./test-docker-signals.sh [base-image] [test-type]
# Test types: pm2-exec, raw-exec, pm2, raw
# Example: ./test-docker-signals.sh node:20-alpine raw-exec
# Defaults
BASE_IMAGE=${1:-"node:18.20-slim"}
TEST_TYPE=${2:-"pm2-exec"}

echo "🐳 Building Docker image with base: $BASE_IMAGE"
docker build --build-arg BASE_IMAGE="$BASE_IMAGE" -t nodejs-signal-test .

echo "🚀 Starting container..."
docker run -d --name signal-test -p 3000:3000 nodejs-signal-test npm run start:$TEST_TYPE

echo "⏳ Waiting for container to start..."
sleep 3

echo "📊 Testing endpoints..."
echo "Basic info:"
curl -s http://localhost:3000/ | jq .

echo -e "\nHealth check:"
curl -s http://localhost:3000/health | jq .

echo -e "\n🛑 Testing graceful shutdown..."
echo "Test: $TEST_TYPE with base image: $BASE_IMAGE"
echo "Sending SIGTERM to container..."
docker kill --signal=SIGTERM signal-test

echo "⏳ Waiting for graceful shutdown..."
sleep 2

echo "📋 Container logs:"
docker logs signal-test

echo -e "\n🧹 Cleaning up..."
docker rm signal-test

echo "✅ Test completed!"
