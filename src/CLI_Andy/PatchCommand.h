#ifndef PATCH_COMMAND_H
#define PATCH_COMMAND_H

#include "Command.h"
#include "../storage/IUserStorage.h"
#include <vector>

class PatchCommand : public Command {
private:
    int _userId;
    std::vector<int> _productIds;
    IUserStorage& _storage; // שימוש בממשק שעידו הגדיר

public:
    PatchCommand(int userId, const std::vector<int>& productIds, IUserStorage& storage)
        : _userId(userId), _productIds(productIds), _storage(storage) {}

    void execute() override;
    std::string getName() const override { return "patch"; }
};

#endif