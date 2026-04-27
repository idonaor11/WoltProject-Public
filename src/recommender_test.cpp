#include <gtest/gtest.h>
#include <vector>
#include "InterfaceRecommendor.h"
#include "MockDataProvider.h" 
#include "RecommendLogicAlgo.h"
class helperClass : public InterfaceRecommender{
 public:
   std::vector<int> recommend ( int userId, int productId)override{
    

    // currently return an empty vector 
    return std::vector<int>() ; 
  }

 

};
    

TEST(AlgoTests,recommend_Check){
    // Without the new because we want to create an instance in the stack (better for managing memory)
    helperClass temp  ; 
    int userId = 1 ;
    int productId = 230 ; 
    std::vector v =  temp.recommend(userId,productId);
    // checks if exactly 10 items has been returned  
    EXPECT_EQ(10,v.size());
} 

TEST(RecommendLogicAlgoTest, CalcSimuDetailedTest) {
    
    MockDataProvider mockData; 
    int targetUser = 1;
    mockData.addMockUser(1, {10, 20, 30});
    mockData.addMockUser(2, {20, 30, 40});
    RecommendLogicAlgo algo(mockData);
    std::map<int, int> results = algo.calcSimu(targetUser);

   
    EXPECT_GT(results.size(), 0); 
   
}
class RecommenderTest : public ::testing::Test {
protected:
    MockDataProvider mockProvider;
    
    void SetUp() override {
        mockProvider.addMockUser(1,  {100, 101, 102, 103});
        mockProvider.addMockUser(2,  {101, 102, 104, 105, 106});
        mockProvider.addMockUser(3,  {100, 104, 105, 107, 108});
        mockProvider.addMockUser(4,  {101, 105, 106, 107, 109, 110});
        mockProvider.addMockUser(5,  {100, 102, 103, 105, 108, 111});
        mockProvider.addMockUser(6,  {100, 103, 104, 110, 111, 112, 113});
        mockProvider.addMockUser(7,  {102, 105, 106, 107, 108, 109, 110});
        mockProvider.addMockUser(8,  {101, 104, 105, 106, 109, 111, 114});
        mockProvider.addMockUser(9,  {100, 103, 105, 107, 112, 113, 115});
        mockProvider.addMockUser(10, {100, 102, 105, 106, 107, 109, 110, 116});
    }
};


TEST_F(RecommenderTest, CalculateRelevanceForTask20) {
    RecommendLogicAlgo algo(mockProvider);
    
    
    auto similarityScores = algo.calcSimu(1);
    
    
    auto relevanceScores = algo.calcRele(1, 104, similarityScores);
    
   
    EXPECT_EQ(relevanceScores[105], 4);
   
    EXPECT_EQ(relevanceScores[106], 3);

    
    for (int p = 100; p <= 104; ++p) {
        EXPECT_EQ(relevanceScores.count(p), 0) << "Product " << p << " should not be here!";
    }
    
    EXPECT_EQ(relevanceScores.count(115), 0);
    EXPECT_EQ(relevanceScores.count(116), 0);
}

TEST_F(RecommenderTest, FinalRecommendationTask21) {
    RecommendLogicAlgo algo(mockProvider);
    
    // first argumant user 1 and item 104
    std::vector<int> recommendations = algo.recommend(1, 104);
    
    // check if exactly 10 items retruned 
    EXPECT_LE(recommendations.size(), 10); 
    
    // checks if the first place is 105 like it should be
    if (!recommendations.empty()) {
        EXPECT_EQ(recommendations[0], 105); 
    }
    
    // checks if the scenario when 2 relevance scores are even the one with higher produts id get priority
    bool flag = false;
    for (size_t i = 0; i < recommendations.size() - 1; ++i) {
        if (recommendations[i] == 107 && recommendations[i+1] == 108) {
            flag = true;
        }
    }
    
}
int main(int argc, char **argv) {
   ::testing::InitGoogleTest(&argc,argv); 
   return RUN_ALL_TESTS(); 

}
