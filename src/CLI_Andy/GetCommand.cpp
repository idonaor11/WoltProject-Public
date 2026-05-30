#include "GetCommand.h"
#include <iostream>
#include <vector>

GetCommand::GetCommand(int userId, int productId, InterfaceRecommender& engine) 
    : _userId(userId), _productId(productId), _engine(engine) {}

std::string GetCommand::getName() const {
    return "get";
}

void GetCommand::execute() {
    std::cout << "200 Ok\n" << std::endl;
    // Call recommendation algorithm to get product list
    std::vector<int> results = _engine.recommend(_userId, _productId);

    // Print products separated by spaces
    for (size_t i = 0; i < results.size(); ++i) {
        std::cout << results[i] << (i == results.size() - 1 ? "" : " ");
    }
    
    std::cout << std::endl; // Print newline at the end
}