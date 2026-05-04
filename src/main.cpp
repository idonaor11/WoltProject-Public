
#include <iostream>
#include <string>
#include "CommandParser.h"
#include "Command.h"

int main() {
    FileStorage storage("data/users.txt");
    CommandParser parser(storage);
    
    std::string input;

    // Infinite loop reading lines from standard input
    while (std::getline(std::cin, input)) {
        // Attempt to parse the command
        auto cmd = parser.parse(input);

        // If command is valid, execute it; otherwise, ignore silently
        if (cmd) {
            cmd->execute();
        }
    }

    return 0;
}