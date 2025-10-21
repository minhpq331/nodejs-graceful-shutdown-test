# Use dynamic base image (defaults to node:18.20-slim)
ARG BASE_IMAGE=node:18.20-slim
FROM ${BASE_IMAGE}

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port
EXPOSE 3000

# Start the application
CMD ["npm", "run", "start:pm2-exec"]
