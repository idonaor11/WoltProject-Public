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

    for (char &c : firstWord) {
        c = std::toupper(static_cast<unsigned char>(c));
    }

    // Handle help command
    if (firstWord == "HELP") {
        return std::make_unique<HelpCommand>();
    }

    // Handle POST command (Replaces add)
    if (firstWord == "POST") {
        int userId;
        if (!(ss >> userId)) return std::make_unique<StatusResponseCommand>("400 Bad Request");
    // שימוש במתודה של עידו: אם המשתמש כבר קיים -> שגיאה 400 לפי הפרוטוקול
        if (_storage.userExist(userId)) {
             return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }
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

        return std::make_unique<PostCommand>(userId, productIds, _storage);
    }
    
    // Handle PATCH command
    if (firstWord == "PATCH") {
        int userId;
        if (!(ss >> userId)) return std::make_unique<StatusResponseCommand>("400 Bad Request");

        std::vector<int> productIds;
        int pid;
        while (ss >> pid) {
            productIds.push_back(pid);
        }

        if (ss.fail() && !ss.eof()) {
             return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

         if (productIds.empty()) {
             return std::make_unique<StatusResponseCommand>("400 Bad Request");
        }

         // שימוש במתודה של עידו: אם המשתמש *לא* קיים -> החזרת 404 Not Found
         if (!_storage.userExist(userId)) {
              return std::make_unique<StatusResponseCommand>("404 Not Found");
         }

        return std::make_unique<PatchCommand>(userId, productIds, _storage);
    }    
    
    // Handle DELETE command (PW-93)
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

        // בדיקה אם המשתמש קיים - אם לא קיים מחזירים 404 לפי הפרוטוקול
        if (!_storage.userExist(userId)) {
             return std::make_unique<StatusResponseCommand>("404 Not Found");
        }

        return std::make_unique<DeleteCommand>(userId, productIds, _storage);
    }
    

    // Handle recommend command
    if (firstWord == "GET") {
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

        return std::make_unique<GetCommand>(userId, productId, _engine);
    }

    
    // Unknown command - return nullptr for silent ignore
    return std::make_unique<StatusResponseCommand>("400 Bad Request");
}