#include <map>
#include <vector>
#include <unordered_set>
#include "RecommendLogicAlgo.h"


   
    RecommendLogicAlgo::RecommendLogicAlgo(const InterfaceDataProvider& provider) 
    : dataProvider(provider) {}

    // calculate the simularity scoring
    std::map<int, int> RecommendLogicAlgo::calcSimu(int mainUser) {
    std::map<int, int> similarityScores;

    std::vector<int> mainUserProducts = dataProvider.getProductsByUserId(mainUser);
    std::unordered_set<int> MainUserPSet(mainUserProducts.begin(),mainUserProducts.end());
  
    // for the for each loop to work it needs to know which data to run on  
    auto allUsers = dataProvider.getAllUserIds();
    
    int similarityCounter =  0 ;
    
    for (int userId :allUsers){
        //there is no reason to check for mainUser
        if(userId == mainUser) {
            continue;
        }

        similarityCounter= 0 ;
        std::vector<int> otherUserProducts = dataProvider.getProductsByUserId(userId);
        for ( int item :otherUserProducts){
             
              if (MainUserPSet.count(item)){
                   similarityCounter ++;
              }
        }
        // there is no real reason to add to the map user without any similarity
        if (similarityCounter > 0) {
            similarityScores[userId] = similarityCounter;
        }

    }
    return similarityScores;
}

    // calculate the relvency scoring
   std::map<int, int> RecommendLogicAlgo::calcRele(int userId, const std::map<int, int>& similarityScores) {
    std::map<int, int> relevanceScores;
    // הלוגיקה תתווסף כאן
    return relevanceScores;
}

    



// take the simularity  &  relvency scoring and return the list of 10 items 
std::vector<int> RecommendLogicAlgo::recommend(int userId, int productId) {
    // activate the methods which calcs the relvant info
    auto simScores = calcSimu(userId);
    auto releScores = calcRele(userId, simScores);
    
    
    return {}; 
}

