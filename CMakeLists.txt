cmake_minimum_required(VERSION 3.10)
project(WoltProject)

set(CMAKE_CXX_STANDARD 17)

# Google Test configuration
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/release-1.11.0.zip
)
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

# Add team subdirectories
add_subdirectory(src/CLI_Andy)

# Future subdirectories for team members:
# add_subdirectory(src/Data_Ido)
# add_subdirectory(src/Engine_Ilay)

# Create main application executable
add_executable(wolt_app src/main.cpp)

# Link application to CLILib library
target_link_libraries(wolt_app CLILib) 
target_include_directories(wolt_app PUBLIC src)

# Create test runner executable
add_executable(runTests tests/parser_test.cpp)

# Link tests to GTest and project logic
target_link_libraries(runTests gtest_main CLILib)
target_include_directories(runTests PUBLIC src)