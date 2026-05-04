# Use the official GCC image
FROM gcc:latest

# Install CMake (mandatory for project compilation)
RUN apt-get update && apt-get install -y cmake

# Copy the entire project into the container
COPY . /usr/src/myapp

# Set the working directory
WORKDIR /usr/src/myapp

# Create build directory and perform compilation
RUN mkdir build
WORKDIR /usr/src/myapp/build
RUN cmake .. && make

# Run the tests when the container starts up
CMD ["./build/wolt_app"]