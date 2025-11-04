FROM crystallang/crystal:1.9-alpine AS builder

WORKDIR /app

# Install system dependencies
RUN apk add --no-cache libssl3

# Copy dependency files
COPY shard.yml shard.lock ./

# Install Crystal dependencies
RUN shards install

# Copy source code
COPY . .

# Build the application
RUN crystal build src/metadata_api.cr --release --static

# Runtime stage
FROM alpine:latest

RUN apk add --no-cache libssl3 ca-certificates

WORKDIR /app

# Copy the binary from builder
COPY --from=builder /app/metadata_api /app/metadata_api

# Expose port
EXPOSE 3001

# Set environment variables
ENV PORT=3001
ENV HOST=0.0.0.0

# Run the application
CMD ["/app/metadata_api"]

