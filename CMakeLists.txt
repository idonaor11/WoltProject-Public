cmake_minimum_required(VERSION 3.10)
project(WoltProject)

set(CMAKE_CXX_STANDARD 17)
include_directories(src)

# Google Test configuration
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/release-1.11.0.zip
)
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

# Add subdirectories
add_subdirectory(src/CLI_Andy)
add_subdirectory(src/storage)
add_subdirectory(src/RecommandCmake)

# --- Main Application ---
add_executable(wolt_app src/main.cpp)
target_link_libraries(wolt_app 
    CLILib 
    StorageLib 
    RecommenderLib
)
target_include_directories(wolt_app PUBLIC src)

# --- Global Test Runner ---
add_executable(runTests 
    tests/parser_test.cpp 
    src/RecommandCmake/recommender_test.cpp
    src/storage/TestStorage.cpp
)

target_link_libraries(runTests 
    CLILib 
    StorageLib 
    RecommenderLib 
    gtest_main
)

target_include_directories(runTests PUBLIC src)