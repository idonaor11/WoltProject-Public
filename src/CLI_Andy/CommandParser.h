#ifndef COMMAND_PARSER_H
#define COMMAND_PARSER_H

#include <string>
#include <memory>
#include "Command.h"
#include "../storage/FileStorage.h"
#include "../RecommandCmake/InterfaceRecommendor.h"

class CommandParser {
public:
   CommandParser(FileStorage& storage, InterfaceRecommender& engine) : _storage(storage), _engine(engine) {}
   std::unique_ptr<Command> parse(const std::string& input);

private:
    FileStorage& _storage;
    InterfaceRecommender& _engine;
};

#endif