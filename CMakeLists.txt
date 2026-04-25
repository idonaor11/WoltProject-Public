cmake_minimum_required(VERSION 3.10)
project(WoltProject)

set(CMAKE_CXX_STANDARD 17)

# Download Google Test from the internet (exactly according to the previous template)
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/release-1.11.0.zip
)
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

# Define the test executable
# Note the paths: the files are located in the src and tests folders
add_executable(runTests tests/parser_test.cpp src/CommandParser.cpp src/AddCommand.cpp src/RecommendCommand.cpp )

# Link to the gtest_main library (which provides an automatic main for the tests)
target_link_libraries(runTests gtest_main)

# Add the src folder to the include path so that the tests can find the headers
target_include_directories(runTests PUBLIC src)