#include <gtest/gtest.h>
#include <vector>
#include "InterfaceRecommender.h"
#include "MockDataProvider.h" 
#include "RecommendLogicAlgo.h"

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
    EXPECT_TRUE(flag) << "Tie-breaker failed: 107 should come before 108!";
    
}

TEST_F(RecommenderTest, ZeroSimilarityResultsInNoRecommendations) {
    
    mockProvider.addMockUser(88, {999}); 
    RecommendLogicAlgo algo(mockProvider);
    
    std::vector<int> recommendations = algo.recommend(88, 104);
    
    
    EXPECT_TRUE(recommendations.empty()) << "Should return nothing if all similarity scores are 0.";
}

TEST_F(RecommenderTest, ReturnOnlyPositiveRelevanceItems) {
    
    MockDataProvider smallMock;
    smallMock.addMockUser(1, {10, 20});
    smallMock.addMockUser(2, {10, 30, 40}); 
    
    RecommendLogicAlgo algo(smallMock);
    std::vector<int> recommendations = algo.recommend(1, 10);
    
    
    EXPECT_EQ(recommendations.size(), 2);
    
    for(int id : recommendations) {
        EXPECT_GT(id, 0); 
    }
}

TEST_F(RecommenderTest, ValidCommandUnknownIDs) {
    RecommendLogicAlgo algo(mockProvider);
    std::vector<int> recommendations = algo.recommend(500, 600);
    EXPECT_TRUE(recommendations.empty());
}

TEST_F(RecommenderTest, UserWithNoHistoryTest) {
    
    mockProvider.addMockUser(50, {}); 
    RecommendLogicAlgo algo(mockProvider);
    
    std::vector<int> recommendations = algo.recommend(50, 104);
    
   
    EXPECT_TRUE(recommendations.empty()) << "User with no history should not get recommendations.";
}
int main(int argc, char **argv) {
   ::testing::InitGoogleTest(&argc,argv); 
   return RUN_ALL_TESTS(); 

}
