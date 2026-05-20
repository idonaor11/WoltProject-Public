#include "CommandParser.h"
#include "HelpCommand.h"
#include <sstream>
#include <vector>
#include "../storage/FileStorage.h"
#include "RecommandCmake/InterfaceRecommender.h"
#include "StatusResponseCommand.h"
#include "PostCommand.h"
#include "GetCommand.h"
#include "PatchCommand.h"
#include "DeleteCommand.h"
#include <cctype>
#include <locale>

// Handles help, POST, PATCH, DELETE, and GET commands with structural error handling
std::unique_ptr<Command> CommandParser::parse(const std::string& input) {
    // Ensure no tabs are present in the input - generic structural error (400)
    if (input.find('\t') != std::string::npos) {
        return std::make_unique<StatusResponseCommand>("400 Bad Request");
    }

    std::stringstream ss(input);
    std::string firstWord;

    // Extract the first word
    if (!(ss >> firstWord)) {
        return std::make_unique<StatusResponseCommand>("400 Bad Request");
    }

    // Convert command to uppercase for case insensitivity support
    for (char &c : firstWord) {
        c = std::toupper(static_cast<unsigned char>(c));
    }

    // Handle HELP command עם הגנה מפני ארגomנטים מיותרים
    if (firstWord == "HELP") {
        std::string extra;
        if (ss >> extra) { // אם יש עוד מילים/מספרים בצינור אחרי ה-HELP
          return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }
        return std::make_unique<HelpCommand>();
    }

    // Handle POST command
    if (firstWord == "POST") {
        int userId;
        if (!(ss >> userId)) return std::make_unique<StatusResponseCommand>("400 Bad Request");

        std::vector<int> productIds;
        std::string token;
        while (ss >> token) {
            try {
                size_t pos;
                int pid = std::stoi(token, &pos);
                if (pos != token.size()) return std::make_unique<StatusResponseCommand>("400 Bad Request");
                productIds.push_back(pid);
            } catch (...) {
                return std::make_unique<StatusResponseCommand>("400 Bad Request");
            }
        }

        if (productIds.empty()) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        // Clean approach: no userExist check here. Responsibility deferred to the command execution phase
        return std::make_unique<PostCommand>(userId, productIds, _storage);
    }
    
    // Handle PATCH command
    if (firstWord == "PATCH") {
        int userId;
        if (!(ss >> userId)) return std::make_unique<StatusResponseCommand>("400 Bad Request");

        std::vector<int> productIds;
        std::string token;
        while (ss >> token) {
            try {
                size_t pos;
                int pid = std::stoi(token, &pos);
                if (pos != token.size()) return std::make_unique<StatusResponseCommand>("400 Bad Request");
                productIds.push_back(pid);
            } catch (...) {
                return std::make_unique<StatusResponseCommand>("400 Bad Request");
            }
        }

        if (productIds.empty()) {
             return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        // Clean approach: no userExist check here. Responsibility deferred to the command execution phase
        return std::make_unique<PatchCommand>(userId, productIds, _storage);
    }    
    
    // Handle DELETE command
    if (firstWord == "DELETE") {
        int userId;
        if (!(ss >> userId)) return std::make_unique<StatusResponseCommand>("400 Bad Request");

        std::vector<int> productIds;
        std::string token;
        while (ss >> token) {
            try {
                size_t pos;
                int pid = std::stoi(token, &pos);
                if (pos != token.size()) return std::make_unique<StatusResponseCommand>("400 Bad Request");
                productIds.push_back(pid);
            } catch (...) {
                return std::make_unique<StatusResponseCommand>("400 Bad Request");
            }
        }

        if (productIds.empty()) return std::make_unique<StatusResponseCommand>("400 Bad Request");

        // Clean approach: no userExist check here. Responsibility deferred to the command execution phase
        return std::make_unique<DeleteCommand>(userId, productIds, _storage);
    }

    // Handle GET command
    if (firstWord == "GET") {
        int userId, productId;
        
        if (!(ss >> userId >> productId)) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        std::string extra;
        if (ss >> extra) {
            return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

        return std::make_unique<GetCommand>(userId, productId, _engine);
    }
    
    // Unknown command fallback
    return std::make_unique<StatusResponseCommand>("400 Bad Request");
}