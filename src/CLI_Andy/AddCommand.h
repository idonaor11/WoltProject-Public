#ifndef ADD_COMMAND_H
#define ADD_COMMAND_H

#include "Command.h"
#include <vector>
#include <string>
#include "../storage/FileStorage.h" // Assuming Storage is defined in this header

/**
 * PW-13: Concrete command for adding product views.
 * Stores the user ID and the list of product IDs extracted by the Parser.
 */
class AddCommand : public Command {
public:
    // Constructor receiving the extracted data
    AddCommand(int userId, std::vector<int> productIds, FileStorage& storage);

    // Returns "add" for identification purposes
    std::string getName() const override;

    // Logic implementation (at this stage a stub for task PW-12)
    void execute() override;

private:
    int _userId;
    std::vector<int> _productIds;
    FileStorage& _storage;
};

#endif