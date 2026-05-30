#ifndef ANDY_CLI_H
#define ANDY_CLI_H

#include <string>
#include "CommandParser.h"

class AndyCLI {
public:
    // Constructor accepting a reference to the CommandParser
    AndyCLI(CommandParser& parser);

    // Processes the raw string command and returns the response
    std::string processRawCommand(const std::string& request);

private:
    CommandParser& _parser; // Internal reference to the CommandParser instances
};

#endif