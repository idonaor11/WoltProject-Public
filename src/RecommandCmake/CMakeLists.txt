add_library(RecommandLib STATIC 
    RecommendLogicAlgo.cpp
)


target_include_directories(RecommandLib PUBLIC .)

target_link_libraries(RecommandLib PRIVATE gtest)

add_executable(recommender_unit_test recommender_test.cpp)

target_link_libraries(recommender_unit_test RecommandLib gtest_main)