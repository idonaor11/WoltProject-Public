#include "DeleteCommand.h"
#include <iostream>

void DeleteCommand::execute() {
    // Execute deletion logic in storage and check the result
    if (_storage.removeUserProduct(_userId, _productIds)) {
        // If deletion succeeds
        std::cout << "204 No Content" << std::endl;
    } else {
        // If deletion fails (e.g., product did not exist for the user)
        std::cout << "404 Not Found" << std::endl;
    }
}