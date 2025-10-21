# Node.js Graceful Shutdown Test Tool

A testing tool to verify that Node.js applications handle graceful shutdown correctly in Docker containers.

## 🎯 Purpose

Test whether your Node.js application:
- Properly handles OS signals (SIGTERM, SIGINT)
- Gracefully closes HTTP connections
- Exits cleanly without data loss
- Works correctly with docker

## 🚀 Quick Start

### Prerequisites
- Docker installed and running
- `jq` installed for JSON formatting (optional)

### Usage

```bash
chmod +x test-docker-signals.sh
./test-docker-signals.sh
```

### Parameters

```bash
# Usage: ./test-docker-signals.sh [base-image] [test-type]
./test-docker-signals.sh                           # Default: node:18.20-slim pm2-exec
./test-docker-signals.sh node:20-alpine            # Alpine with default pm2-exec
./test-docker-signals.sh node:20-alpine raw-exec   # Alpine with raw Node.js exec
```

### Test Types

| Test Type | Signal Received | Use Case |
|-----------|-----------------|----------|
| `pm2-exec` | SIGINT | Production with PM2 |
| `raw-exec` | SIGTERM | Production without PM2 |
| `pm2` | SIGINT | Development with PM2 |
| `raw` | SIGTERM | Development without PM2 |

## 📋 What Gets Tested

1. **Application Startup** - Server starts and endpoints are accessible
2. **Basic Functionality** - Tests `/`, `/health`, and `/long-running` endpoints
3. **Graceful Shutdown** - Sends SIGTERM and verifies clean shutdown
4. **Logging** - Captures shutdown process logs

## 🔧 How It Works

### Signal Behavior
- **PM2**: Converts SIGTERM to SIGINT
- **Raw Node.js**: Receives SIGTERM directly

### Test Process
1. Build Docker image with specified base image
2. Start container with specified test type
3. Test endpoints to ensure app is running
4. Send SIGTERM via `docker kill SIGTERM`
5. Capture logs and verify graceful shutdown
6. Clean up container resources

## 📊 Expected Output

### Successful Shutdown
```
🛑 Received SIGTERM. Starting graceful shutdown...
✅ HTTP server closed
✅ All connections closed
👋 Graceful shutdown completed
🏁 Process exiting with code: 0
```

### Failed Shutdown
```
🛑 Received SIGTERM. Starting graceful shutdown...
⚠️  Forced shutdown after timeout
🏁 Process exiting with code: 1
```

## 🛠️ Customization

Edit `app.js` to test your specific application patterns or modify `test-docker-signals.sh` for additional testing scenarios.

## 🐛 Troubleshooting

- **Container won't start**: Check base image compatibility and port availability
- **Signals not received**: Ensure proper signal handling in your application
- **PM2 errors**: "spawn ps ENOENT" errors are normal in containers
- **Debug mode**: Run with `set -x ./test-docker-signals.sh` for verbose output

## 📄 License

MIT License - Feel free to use this tool in your projects.

---

**Happy Testing!** 🎉
