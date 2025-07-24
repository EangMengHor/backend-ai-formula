# Use official slim Node image
FROM node:20-slim

# Install LaTeX (XeLaTeX) and required system packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    texlive-xetex \
    texlive-latex-extra \
    texlive-fonts-recommended \
    texlive-fonts-extra \
    texlive-plain-generic \
    texlive-science \
    texlive-pictures \
    fontconfig \
    ca-certificates \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm install --omit=dev --prefer-offline

# Copy your application code
COPY . .

# Port expected by DigitalOcean App Platform
EXPOSE 8080

# Start the application
CMD ["npm", "run", "start"]
