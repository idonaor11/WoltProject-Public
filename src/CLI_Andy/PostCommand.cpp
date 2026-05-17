#include "PostCommand.h"
#include <iostream>

// Using Member Initializer List for efficient performance
PostCommand::PostCommand(int userId, std::vector<int> productIds, FileStorage& storage) 
    : _userId(userId), _productIds(std::move(productIds)), _storage(storage) {}

std::string PostCommand::getName() const {
    return "post";
}

void PostCommand::execute() {
    // המתודה של עידו מחזירה true אם ההוספה הצליחה
    if (_storage.addUser(_userId, _productIds)) {
        std::cout << "201 Created" << std::endl;
    } else {
        std::cout << "400 Bad Request" << std::endl;
    }
}