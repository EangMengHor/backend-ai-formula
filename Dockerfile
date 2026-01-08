# Use modern Node runtime (22 works best for Firecrawl + your deps)
FROM node:22-slim

# Install XeLaTeX, Chromium, and required system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    # LaTeX packages
    texlive-xetex \
    texlive-latex-extra \
    texlive-fonts-recommended \
    texlive-plain-generic \
    lmodern \
    fontconfig \
    ghostscript \
    poppler-utils \
    imagemagick \
    ca-certificates \
    # Chromium for Puppeteer (includes all dependencies)
    chromium \
    fonts-liberation \
    fonts-noto-color-emoji \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Use system Chromium instead of Puppeteer's bundled Chrome
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

# Optional: only add if you know you need TikZ or PGFPlots
# RUN apt-get update && apt-get install -y --no-install-recommends \
#     texlive-pictures \
#     && apt-get clean && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm install --omit=dev --prefer-offline

# Copy application code
COPY . .

# Expose port for DigitalOcean
EXPOSE 8080

# Run app
CMD ["npm", "run", "start"]
