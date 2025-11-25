# Stage 1: Build stage
FROM node:20.11.0-alpine3.19 AS builder

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create a non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

# Set working directory
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@9

# Copy package files with correct ownership
COPY --chown=nodejs:nodejs package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code and configuration files
COPY --chown=nodejs:nodejs . .

# Build the application
RUN pnpm run build

# Stage 2: Production stage
FROM nginx:1.25.3-alpine AS production

# Install dumb-init
RUN apk add --no-cache dumb-init

# Create a non-root user for nginx
RUN addgroup -g 101 -S nginx-custom && \
  adduser -S nginx-custom -u 101 -G nginx-custom

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder stage
COPY --from=builder --chown=nginx-custom:nginx-custom /app/dist /usr/share/nginx/html

# Modify permissions for nginx to run as non-root
RUN chown -R nginx-custom:nginx-custom /usr/share/nginx/html && \
  chown -R nginx-custom:nginx-custom /var/cache/nginx && \
  chown -R nginx-custom:nginx-custom /var/log/nginx && \
  touch /var/run/nginx.pid && \
  chown -R nginx-custom:nginx-custom /var/run/nginx.pid

# Switch to non-root user
USER nginx-custom

# Expose port 8080 (non-privileged port)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8080/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["nginx", "-g", "daemon off;"]
