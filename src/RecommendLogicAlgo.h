#ifndef RECOMMEND_LOGIC_ALGO_H
#define RECOMMEND_LOGIC_ALGO_H
#include <gtest/gtest_prod.h>
#include "InterfaceRecommendor.h"
#include <map>
#include <gtest/gtest_prod.h>

class RecommendLogicAlgo : public InterfaceRecommender {
    FRIEND_TEST(RecommenderTest, CalculateRelevanceForTask20);
private:
    const InterfaceDataProvider& dataProvider; 
    std::map<int, int> calcSimu(int mainUser);
    std::map<int, int> calcRele(int userId,int productId ,const std::map<int, int>& similarityScores);
    FRIEND_TEST(RecommendLogicAlgoTest, CalcSimuDetailedTest);
public:
    RecommendLogicAlgo(const InterfaceDataProvider& provider);
    std::vector<int> recommend(int userId, int productId) override;
};

#endif