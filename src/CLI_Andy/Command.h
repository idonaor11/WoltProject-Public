#ifndef COMMAND_H
#define COMMAND_H

#include <string>

// Abstract base class for all commands (SOLID: Interface Segregation)
class Command {
public:
    virtual ~Command() = default;

    // Returns the name of the command (e.g., "help", "add")
    virtual std::string getName() const = 0;

    // Executes the command logic
    virtual void execute() = 0;
};

#endif