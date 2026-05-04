#include "AddCommand.h"
#include <iostream>

// Using Member Initializer List for efficient performance
AddCommand::AddCommand(int userId, std::vector<int> productIds, FileStorage& storage) 
    : _userId(userId), _productIds(std::move(productIds)), _storage(storage) {}

std::string AddCommand::getName() const {
    return "add";
}

void AddCommand::execute() {
    _storage.addUser(_userId, _productIds);
}