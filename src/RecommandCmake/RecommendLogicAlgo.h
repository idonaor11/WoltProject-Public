#ifndef RECOMMEND_LOGIC_ALGO_H
#define RECOMMEND_LOGIC_ALGO_H
#include "InterfaceRecommendor.h"
#include <map>
//#include <gtest/gtest_prod.h>

class RecommendLogicAlgo : public InterfaceRecommender {
private:
    const InterfaceDataProvider& dataProvider; 
public:
    std::map<int, int> calcSimu(int mainUser);
    RecommendLogicAlgo(const InterfaceDataProvider& provider);
    std::vector<int> recommend(int userId, int productId) override;
    std::map<int, int> calcSimu(int mainUser);
    std::map<int, int> calcRele(int userId,int productId ,const std::map<int, int>& similarityScores);
    std::vector<int> calcList(const std::map<int, int>& relevenceScores) ;
};

#endif
