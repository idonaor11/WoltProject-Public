#ifndef COMMAND_PARSER_H
#define COMMAND_PARSER_H

#include <string>
#include <memory>
#include "Command.h"
#include "../FileStorage.h"

class CommandParser {
public:
    CommandParser(FileStorage& storage) : _storage(storage) {}
    std::unique_ptr<Command> parse(const std::string& input);

private:
    FileStorage& _storage;
};

#endif