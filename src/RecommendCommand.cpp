#include "RecommendCommand.h"

RecommendCommand::RecommendCommand(int userId, int productId) 
    : _userId(userId), _productId(productId) {}

std::string RecommendCommand::getName() const {
    return "recommend";
}

void RecommendCommand::execute() {
    // Recommendation algorithm logic to be implemented
}