#include <gtest/gtest.h>
#include <vector>
#include "InterfaceRecommendor.h"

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




int main(int argc, char **argv) {
   ::testing::InitGoogleTest(&argc,argv); // simply inisialize the gtest
   return RUN_ALL_TESTS(); 

}
