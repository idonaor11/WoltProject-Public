#ifndef COMMAND_PARSER_H
#define COMMAND_PARSER_H

#include <string>
#include <memory>

// Abstract interface for SOLID principles
class Command {
public:
    virtual ~Command() = default;
    virtual std::string getName() const = 0;
};

// Stub for HelpCommand
class HelpCommand : public Command {
public:
    std::string getName() const override { return "help"; }
};

// The Parser we are testing (PW-13)
class CommandParser {
public:
    std::unique_ptr<Command> parse(const std::string& input);
};

#endif