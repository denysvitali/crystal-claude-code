# Multi-stage build for Crystal Electron application
FROM node:22-bullseye AS base

# Install system dependencies required for Electron and native modules
RUN apt-get update && apt-get install -y \
    git \
    python3 \
    make \
    g++ \
    libnss3-dev \
    libgconf-2-4 \
    libxss1 \
    libxtst6 \
    libxrandr2 \
    libasound2-dev \
    libpangocairo-1.0-0 \
    libatk1.0-dev \
    libcairo-gobject2 \
    libgtk-3-dev \
    libgdk-pixbuf2.0-dev \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm globally
RUN npm install -g pnpm@10.11.1

# Set working directory
WORKDIR /app

# Copy package files for dependency installation
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY frontend/package.json ./frontend/
COPY main/package.json ./main/

# Install dependencies
RUN pnpm install --no-frozen-lockfile

# Copy source code
COPY . .

# Build stage
FROM base AS builder

# Set environment variables for Electron build
ENV CI=true
ENV ELECTRON_CACHE=/tmp/.cache/electron
ENV ELECTRON_BUILDER_CACHE=/tmp/.cache/electron-builder

# Build the application
RUN pnpm run build:frontend
RUN pnpm run build:main
RUN pnpm run inject-build-info
RUN pnpm run generate-notices

# Production stage
FROM node:22-bullseye-slim AS production

# Install runtime dependencies for Electron
RUN apt-get update && apt-get install -y \
    git \
    xvfb \
    libnss3 \
    libnotify4 \
    libxss1 \
    libxtst6 \
    libatspi2.0-0 \
    libuuid1 \
    libgtk-3-0 \
    libasound2 \
    libdrm2 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libgbm1 \
    libxkbcommon0 \
    libpangocairo-1.0-0 \
    libatk1.0-0 \
    libcairo-gobject2 \
    libgtk-3-0 \
    libgdk-pixbuf2.0-0 \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm
RUN npm install -g pnpm@10.11.1

# Create app directory
WORKDIR /app

# Copy built application
COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/frontend/dist ./frontend/dist/
COPY --from=builder /app/main/dist ./main/dist/
COPY --from=builder /app/node_modules ./node_modules/
COPY --from=builder /app/LICENSE ./
COPY --from=builder /app/NOTICES ./
COPY --from=builder /app/build ./build/

# Copy frontend and main package.json files
COPY --from=builder /app/frontend/package.json ./frontend/
COPY --from=builder /app/main/package.json ./main/

# Create user for running the application (Electron requires non-root)
RUN groupadd -r crystal && useradd -r -g crystal -s /bin/bash crystal
RUN chown -R crystal:crystal /app

# Switch to non-root user
USER crystal

# Set environment variables
ENV NODE_ENV=production
ENV DISPLAY=:99

# Create a startup script that handles X11 display
COPY --chown=crystal:crystal <<EOF /app/start.sh
#!/bin/bash
set -e

# Start Xvfb in the background
Xvfb :99 -screen 0 1024x768x24 &
XVFB_PID=\$!

# Wait for X server to be ready
sleep 2

# Function to cleanup on exit
cleanup() {
    echo "Shutting down..."
    kill \$XVFB_PID 2>/dev/null || true
    exit 0
}

# Set up signal handlers
trap cleanup SIGTERM SIGINT

# Start the application
exec node main/dist/main/src/index.js "\$@"
EOF

RUN chmod +x /app/start.sh

# Expose port for the frontend server (if needed for debugging)
EXPOSE 4521

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD pgrep -f "node main/dist/main/src/index.js" || exit 1

# Default command
CMD ["/app/start.sh"]