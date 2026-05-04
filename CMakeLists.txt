cmake_minimum_required(VERSION 3.10)
project(WoltRecommendationSystem)


set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)


find_package(GTest REQUIRED)
include_directories(${GTEST_INCLUDE_DIRS})


add_library(recommend_logic src/RecommendLogicAlgo.cpp)


add_executable(run_tests src/recommender_test.cpp)


target_link_libraries(run_tests 
    recommend_logic 
    GTest::GTest 
    GTest::Main 
    pthread
)
