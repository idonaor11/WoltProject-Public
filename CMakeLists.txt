cmake_minimum_required(VERSION 3.10)
project(WoltProject)

set(CMAKE_CXX_STANDARD 17)

# Setup Google Test using FetchContent
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/release-1.11.0.zip
)
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

# Define shared source files
set(COMMON_SOURCES 
    src/CommandParser.cpp 
    src/AddCommand.cpp 
    src/RecommendCommand.cpp 
    src/HelpCommand.cpp
)

# Create main application executable
add_executable(wolt_app src/main.cpp ${COMMON_SOURCES})
target_include_directories(wolt_app PUBLIC src)

# Create test runner executable
add_executable(runTests tests/parser_test.cpp ${COMMON_SOURCES})
target_link_libraries(runTests gtest_main)
target_include_directories(runTests PUBLIC src)