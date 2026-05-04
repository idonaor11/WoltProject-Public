#include "AddCommand.h"
#include <iostream>

// Using Member Initializer List for efficient performance
AddCommand::AddCommand(int userId, std::vector<int> productIds) 
    : _userId(userId), _productIds(std::move(productIds)) {}

std::string AddCommand::getName() const {
    return "add";
}

void AddCommand::execute() {
    /**
     * Here the logic for saving data to a file will be implemented later.
     * According to the exercise requirements, all entered information must be saved automatically.
     */
}