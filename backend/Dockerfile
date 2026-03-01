# Use Node.js LTS
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Generate Prisma Client
RUN npx prisma generate

# Copy source code
COPY . .

# Build TypeScript (optional, or run directly with ts-node in dev)
# For production, we should build:
RUN npm run build || echo "No build script defined, skipping build step"

# Expose port
EXPOSE 3000

# Start command
CMD ["npm", "start"]
