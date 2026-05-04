#include "RecommendCommand.h"
#include <iostream>
#include <vector>

RecommendCommand::RecommendCommand(int userId, int productId, InterfaceRecommender& engine) 
    : _userId(userId), _productId(productId), _engine(engine) {}

std::string RecommendCommand::getName() const {
    return "recommend";
}

void RecommendCommand::execute() {
    // Call recommendation algorithm to get product list
    std::vector<int> results = _engine.recommend(_userId, _productId);

    // Print products separated by spaces
    for (size_t i = 0; i < results.size(); ++i) {
        std::cout << results[i] << (i == results.size() - 1 ? "" : " ");
    }
    std::cout << std::endl; // Print newline at the end
}