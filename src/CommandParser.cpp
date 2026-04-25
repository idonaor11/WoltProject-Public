#include "CommandParser.h"
#include "AddCommand.h"
#include <sstream>
#include <vector>
#include <algorithm>

/**
 * PW-13: Implementation of the parse method.
 * Supports "help" and "add" commands.
 */
std::unique_ptr<Command> CommandParser::parse(const std::string& input) {
    // Requirement: No tabs allowed in input (only spaces)
    if (input.find('\t') != std::string::npos) {
        return nullptr;
    }

    std::stringstream ss(input);
    std::string firstWord;

    if (!(ss >> firstWord)) {
        return nullptr;
    }

    if (firstWord == "help") {
        return std::make_unique<HelpCommand>();
    }

    if (firstWord == "add") {
        int userId;
        // Reading the user ID
        if (!(ss >> userId)) return nullptr;

        std::vector<int> productIds;
        int pid;
        // Reading the list of products (can contain a large number of IDs)
        while (ss >> pid) {
            productIds.push_back(pid);
        }
        // Return nullptr if parsing failed before reaching end of input (e.g., non-numeric noise)
        if (ss.fail() && !ss.eof()) {
            return nullptr;
        }
        // Check that there is at least one product as required
        if (productIds.empty()) {
            return nullptr;
        }

        return std::make_unique<AddCommand>(userId, productIds);
    }

    return nullptr;
}