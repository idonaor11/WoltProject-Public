#ifndef COMMAND_PARSER_H
#define COMMAND_PARSER_H

#include <string>
#include <memory>
#include "Command.h"
#include "../storage/FileStorage.h"
#include "RecommandCmake/InterfaceRecommender.h"

class CommandParser {
public:
    // Initialize dependencies via reference
    CommandParser(FileStorage& storage, InterfaceRecommender& engine) : _storage(storage), _engine(engine) {}
    
    // Parses raw input string into an executable command object
    std::unique_ptr<Command> parse(const std::string& input);

private:
    FileStorage& _storage;
    InterfaceRecommender& _engine;
};

#endif