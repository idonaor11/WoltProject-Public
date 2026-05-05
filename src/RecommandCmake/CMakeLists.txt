
add_library(RecommenderLib STATIC RecommendLogicAlgo.cpp)


target_include_directories(RecommenderLib PUBLIC .)


target_link_libraries(RecommenderLib PRIVATE gtest)

target_link_libraries(RecommandLib PRIVATE gtest)

add_executable(recommender_unit_test recommender_test.cpp)
target_link_libraries(recommender_unit_test RecommenderLib gtest_main)