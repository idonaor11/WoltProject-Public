#ifndef COMMAND_PARSER_H
#define COMMAND_PARSER_H

#include <string>
#include <memory>
#include "Command.h"

// The Parser we are testing (PW-13)
class CommandParser {
public:
    std::unique_ptr<Command> parse(const std::string& input);
};

#endif