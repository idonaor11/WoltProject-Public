#ifndef HELP_COMMAND_H
#define HELP_COMMAND_H

#include "Command.h"
#include <string>

/**
 * Command to display available system instructions and usage help.
 */
class HelpCommand : public Command {
public:
    /**
     * Returns the unique identifier for the help command.
     */
    std::string getName() const override;

    /**
     * Executes the logic to print help information to the user.
     */
    void execute() override;
};

#endif