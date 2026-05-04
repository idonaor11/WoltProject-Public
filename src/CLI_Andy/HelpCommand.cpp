#include "HelpCommand.h"
#include <iostream>

/**
 * Returns the command identifier string.
 */
std::string HelpCommand::getName() const {
    return "help";
}

/**
 * Prints the list of supported commands and their usage syntax.
 */
void HelpCommand::execute() {
    // Print the output the user expects to see when requesting help
    std::cout << "Available commands:" << std::endl;
    std::cout << "  help" << std::endl;
    std::cout << "  add <userId> <productId1> <productId2> ..." << std::endl;
    std::cout << "  recommend <userId> <productId>" << std::endl;
}