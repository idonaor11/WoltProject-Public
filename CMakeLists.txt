cmake_minimum_required(VERSION 3.10)
project(WoltProject)

# Enforce C++17 standard for all team members
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Set global include directory so everyone can include from src/
include_directories(src)

# download and include Google Test framework for unit testing
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/release-1.11.0.zip
)

# Force gtest to use shared runtime to avoid compilation errors in Linux/Docker
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)

# download and make available the Google Test framework
FetchContent_MakeAvailable(googletest)

# --- Add subdirectories for team modules ---
# The order is important: storage must be first as other modules depend on it (it will search for cmake files in storage/ and add the library target)
add_subdirectory(src/storage)
add_subdirectory(src/RecommandCmake)
add_subdirectory(src/CLI_Andy)

# --- Main Application (TCP Server) ---
# This turns src/main.cpp into the main executable of the project
add_executable(wolt_app src/main.cpp)

# Link the server executable to all team modules
target_link_libraries(wolt_app 
    PRIVATE
    CLILib 
    StorageLib 
    RecommenderLib
)

# Target include directories so main.cpp can locate all headers easily
target_include_directories(wolt_app PUBLIC src)

# --- Global Test Runner ---
# This builds an executable dedicated to running Google Tests
add_executable(runTests 
    tests/parser_test.cpp 
    src/RecommandCmake/recommender_test.cpp
)

# Link tests to team modules and the gtest main runner
target_link_libraries(runTests 
    PRIVATE
    CLILib 
    StorageLib 
    RecommenderLib 
    gtest_main
)

target_include_directories(runTests PUBLIC src)