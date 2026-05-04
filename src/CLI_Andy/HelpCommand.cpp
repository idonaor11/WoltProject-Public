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
    std::cout << "  add [userid] [productid1] [productid2] ..." << std::endl;
    std::cout << "  recommend [userId] [productid]" << std::endl;
    std::cout << "  help" << std::endl;
}