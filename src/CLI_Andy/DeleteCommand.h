#ifndef DELETE_COMMAND_H
#define DELETE_COMMAND_H

#include "Command.h"
#include "../storage/IUserStorage.h"
#include <vector>
#include <string>

class DeleteCommand : public Command {
private:
    int _userId;
    std::vector<int> _productIds;
    IUserStorage& _storage;

public:
    // Initialize required dependencies for the deletion context
    DeleteCommand(int userId, const std::vector<int>& productIds, IUserStorage& storage)
        : _userId(userId), _productIds(productIds), _storage(storage) {}

    // Executes the removal of specified products from the user storage
    void execute() override;
    
    std::string getName() const override { return "delete"; }
};

#endif