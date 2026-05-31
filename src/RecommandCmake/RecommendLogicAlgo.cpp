#include <map>
#include <vector>
#include <unordered_set>
#include "RecommendLogicAlgo.h"
#include <gtest/gtest_prod.h>
#include <algorithm>



   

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
    std::map<int, int> RecommendLogicAlgo::calcRele(int mainUser, int productId ,const std::map<int, int>& similarityScores) {
    std::map<int, int> relevanceScores;
    std::vector<int> mainUserProducts = dataProvider.getProductsByUserId(mainUser);
    std::unordered_set<int> mainUserPSet(mainUserProducts.begin(),mainUserProducts.end());

     for(auto const& [otherUserId, similiarityScore] :similarityScores ){
         std::vector<int> UserProducts = dataProvider.getProductsByUserId(otherUserId);
         bool flag = false ;
         // check if the user even has produtId as a product he saw
         for(int product : UserProducts){
            if(product == productId){
                flag = true;
                break;
            }
         }


        if(flag){
            for(int product :UserProducts ){
                // check if its not the item that the user just added & check if its not a product that the user already saw
                if(product !=productId && mainUserPSet.find(product) == mainUserPSet.end()){
                  relevanceScores[product]+=similiarityScore;
                }
            }
        }
     }
    return relevanceScores;
}

    std::vector<int> RecommendLogicAlgo::calcList(const std::map<int, int>& relevenceScores) {
        // create a vector of pairs from the map so we can iterate it 
        std::vector<std::pair<int, int>> scorePairs(relevenceScores.begin(), relevenceScores.end()); 
        std::vector<int> Results;
        // using the sort function with a specific lambada which sort by scores and if even then by produt id 
        std::sort(scorePairs.begin(), scorePairs.end(), [](const std::pair<int, int>& a, const std::pair<int, int>& b) {
        // second stands for the relevence scores and first stands for the product id 
        if (a.second != b.second) {
            return a.second > b.second; 
        }
        return a.first < b.first; 
    });
    // iterate the sorted pairs list and put in the return list only the first 10 by acending order 
    for (int i = 0; i < scorePairs.size() && i < 10; ++i) {
        Results.push_back(scorePairs[i].first);
    }

    return Results;
    }


// take the simularity  &  relvency scoring and return the list of 10 items
std::vector<int> RecommendLogicAlgo::recommend(int userId, int productId) {
    // activate the methods which calcs the relvant info
    auto simScores = calcSimu(userId);
    auto releScores = calcRele(userId,productId,simScores);
    auto recommandList=calcList(releScores);
    return recommandList;
}