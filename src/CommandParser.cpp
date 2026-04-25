#include "CommandParser.h"
#include <sstream>

/**
 * PW-13: Implementation of the parse method.
 * This method analyzes the input string and returns the corresponding command.
 */
std::unique_ptr<Command> CommandParser::parse(const std::string& input) {
    // We use std::stringstream to handle strings easily (STL only)
    std::stringstream ss(input);
    std::string firstWord;

    // Extract the first word. ss >> firstWord automatically skips leading 
    // and multiple spaces.
    if (!(ss >> firstWord)) {
        // If the string is empty or contains only spaces, we ignore it.
        return nullptr;
    }

    // Check if the command is "help"
    if (firstWord == "help") {
        return std::make_unique<HelpCommand>();
    }

    // PW-14: If the command is unknown (e.g., "foo"), return nullptr 
    // to ignore it silently.
    return nullptr;
}