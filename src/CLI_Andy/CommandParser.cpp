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
 * Handles help, POST, PATCH, DELETE, and GET commands with structural error handling.
 */
std::unique_ptr<Command> CommandParser::parse(const std::string& input) {
    // הבטחה שאין טאבים בקלט - שגיאת מבנה גנרית (400)
    if (input.find('\t') != std::string::npos) {
        return std::make_unique<StatusResponseCommand>("400 Bad Request");
    }

    std::stringstream ss(input);
    std::string firstWord;

    // חילוץ המילה הראשונה
    if (!(ss >> firstWord)) {
        return std::make_unique<StatusResponseCommand>("400 Bad Request");
    }

    // הפיכת הפקודה ל-Uppercase עבור תמיכה ב-Case Insensitivity
    for (char &c : firstWord) {
        c = std::toupper(static_cast<unsigned char>(c));
    }

    // Handle help command
    if (firstWord == "HELP") {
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

        // גישה נקייה: אין בדיקת userExist. האחריות מועברת לפקודה ולעידו.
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

        // גישה נקייה: אין בדיקת userExist. האחריות מועברת לפקודה ולעידו.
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

        // גישה נקייה: אין בדיקת userExist. האחריות מועברת לפקודה ולעידו.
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
    
    // פקודה לא מוכרת
    return std::make_unique<StatusResponseCommand>("400 Bad Request");
}