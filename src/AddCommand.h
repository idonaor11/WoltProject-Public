#ifndef ADD_COMMAND_H
#define ADD_COMMAND_H

#include "Command.h"
#include <vector>
#include <string>

/**
 * PW-13: Concrete command for adding product views.
 * Stores the user ID and the list of product IDs extracted by the Parser.
 */
class AddCommand : public Command {
public:
    // Constructor receiving the extracted data
    AddCommand(int userId, std::vector<int> productIds);

    // Returns "add" for identification purposes
    std::string getName() const override;

    // Logic implementation (at this stage a stub for task PW-12)
    void execute() override;

private:
    int _userId;
    std::vector<int> _productIds;
};

#endif