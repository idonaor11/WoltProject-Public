
#include <iostream>
#include <string>
#include "CLI_Andy/CommandParser.h"  
#include "CLI_Andy/Command.h"        
#include "storage/FileStorage.h"      
#include "RecommandCmake/RecommendLogicAlgo.h" 

int main() {
    FileStorage storage("data/users.txt");
    RecommendLogicAlgo engine(storage);
    CommandParser parser(storage, engine);
    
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