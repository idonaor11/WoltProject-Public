# Stage 1: Build the C++ application
FROM ubuntu:22.04 AS builder

# Avoid prompts during package installation
ENV DEBIAN_FRONTEND=noninteractive

# Install build tools and dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    wget \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory inside the container
WORKDIR /app

# Copy the entire project into the container
COPY . .

# Create build directory and compile the project
RUN mkdir build && cd build && cmake .. && make -j$(nproc)


# Stage 2: Create the lightweight runtime image
FROM ubuntu:22.04

# Set working directory for the runtime environment
WORKDIR /app

# Copy only the compiled binary from the builder stage
COPY --from=builder /app/build/wolt_app .

# Expose the port the server will listen on
EXPOSE 12345

# Run the server and pass the port as an argument
CMD ["./wolt_app", "12345"]
















