#ifndef COMMAND_PARSER_H
#define COMMAND_PARSER_H

#include <string>
#include <memory>
#include "Command.h"

// Stub for HelpCommand
class HelpCommand : public Command {
public:
    std::string getName() const override { return "help"; }
    void execute() override {}
};

// The Parser we are testing (PW-13)
class CommandParser {
public:
    std::unique_ptr<Command> parse(const std::string& input);
};

#endif