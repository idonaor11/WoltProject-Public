#ifndef GET_COMMAND_H
#define GET_COMMAND_H

#include "Command.h"
#include <string>
#include "RecommandCmake/InterfaceRecommender.h"

/* Command to handle product recommendations for a specific user */
class GetCommand : public Command {
public:
    /* Initializes command with target user and product IDs */
    GetCommand(int userId, int productId, InterfaceRecommender& engine);

    /* Returns the command identifier string */
    std::string getName() const override;

    /* Executes the recommendation logic */
    void execute() override;

private:
    int _userId;
    int _productId;
    InterfaceRecommender& _engine;
};

#endif