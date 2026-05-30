#include "PatchCommand.h"
#include <iostream>

void PatchCommand::execute() {
    // Execute the update logic within storage
    if (_storage.updateUser(_userId, _productIds)) {
        // Print network protocol response as specified
        std::cout << "204 No Content" << std::endl;
    } else {
        std::cout << "404 Not Found" << std::endl;
    }
}