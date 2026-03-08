FROM node:20-slim

# Install system dependencies: FFmpeg, LibreOffice, Ghostscript, ImageMagick, Puppeteer deps
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libreoffice \
    ghostscript \
    imagemagick \
    fonts-liberation \
    fonts-noto \
    # Puppeteer / Chromium dependencies
    ca-certificates \
    wget \
    gnupg \
    libglib2.0-0 \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy workspace files needed for the worker
COPY package.json ./
COPY packages/shared ./packages/shared
COPY apps/worker ./apps/worker

# Install with puppeteer downloading Chromium
ENV PUPPETEER_CACHE_DIR=/app/.cache/puppeteer

RUN npm install --workspace=packages/shared --workspace=apps/worker

# Download Puppeteer browser
RUN npx puppeteer browsers install chrome

ENV NODE_ENV=production
ENV TMP_DIR=/tmp/conversions

CMD ["node", "apps/worker/src/index.js"]
