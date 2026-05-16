#include "CommandParser.h"
#include "AddCommand.h"
#include "RecommendCommand.h"
#include "HelpCommand.h"
#include <sstream>
#include <vector>
#include "../storage/FileStorage.h"
#include "RecommandCmake/InterfaceRecommender.h"
#include "StatusResponseCommand.h"

/**
 * PW-13: Implementation of the parse method.
 * Handles help, add, and recommend commands with silent error handling (PW-14).
 */
std::unique_ptr<Command> CommandParser::parse(const std::string& input) {
    // Check that there are no tabs in input (only spaces allowed)
    if (input.find('\t') != std::string::npos) {
        return std::make_unique<StatusResponseCommand>("400 Bad Request");
    }

    std::stringstream ss(input);
    std::string firstWord;

    // Extract the first word (the command)
    if (!(ss >> firstWord)) {
        return std::make_unique<StatusResponseCommand>("400 Bad Request");
    }

    // Handle help command
    if (firstWord == "help") {
        return std::make_unique<HelpCommand>();
    }

    // Handle add command
    if (firstWord == "add") {
        int userId;
        if (!(ss >> userId)) return std::make_unique<StatusResponseCommand>("400 Bad Request");

        std::vector<int> productIds;
        int pid;
        while (ss >> pid) {
            productIds.push_back(pid);
        }

        // If loop stopped due to non-numeric input (e.g., "abc")
        if (ss.fail() && !ss.eof()) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        // Requirement: Must have at least one product
        if (productIds.empty()) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        return std::make_unique<AddCommand>(userId, productIds, _storage);
    }

    // Handle recommend command
    if (firstWord == "recommend") {
        int userId, productId;
        
        // Read exactly two integers
        if (!(ss >> userId >> productId)) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        // Check for extra trailing characters
        std::string extra;
        if (ss >> extra) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        return std::make_unique<RecommendCommand>(userId, productId, _engine);
    }

    
    // Unknown command - return nullptr for silent ignore
    return std::make_unique<StatusResponseCommand>("400 Bad Request");
}