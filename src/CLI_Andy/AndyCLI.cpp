#include "AndyCLI.h"
#include <sstream>
#include <iostream>

// אתחול הרפרנס של הפארסר בקונסטרקטור
AndyCLI::AndyCLI(CommandParser& parser) : _parser(parser) {}

std::string AndyCLI::processRawCommand(const std::string& request) {
    // 1. לכידת הסטרים של std::cout
    std::stringstream captureStream;
    std::streambuf* oldCoutBuffer = std::cout.rdbuf(captureStream.rdbuf());

    // 2. הפעלת הפארסר באמצעות המשתנה הפנימי של המחלקה (_parser)
    auto cmd = _parser.parse(request);
    
    if (cmd != nullptr) {
        cmd->execute(); 
    } else {
        std::cout << "400 Bad Request" << std::endl;
    }

    // 3. החזרת std::cout למצבו המקורי
    std::cout.rdbuf(oldCoutBuffer);

    // 4. החזרת הפלט שנלכד
    return captureStream.str();
}