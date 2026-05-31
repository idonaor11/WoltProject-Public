#include "AndyCLI.h"
#include <sstream>
#include <iostream>

// Initialize parser reference in the constructor
AndyCLI::AndyCLI(CommandParser& parser) : _parser(parser) {}

std::string AndyCLI::processRawCommand(const std::string& request) {
    // 1. Capture std::cout stream
    std::stringstream captureStream;
    std::streambuf* oldCoutBuffer = std::cout.rdbuf(captureStream.rdbuf());

    // 2. Invoke parser using the internal class member (_parser)
    auto cmd = _parser.parse(request);
    
    if (cmd != nullptr) {
        cmd->execute(); 
    } else {
        std::cout << "400 Bad Request" << std::endl;
    }

    // 3. Restore std::cout to its original state
    std::cout.rdbuf(oldCoutBuffer);

    return captureStream.str();
}