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
    // הדפסת הפלטים כשהם צמודים לשמאל לחלוטין ללא רווחים מקדימים
    std::cout << "DELETE, arguments: [userid] [productid1] [productid2] ..." << std::endl;
    std::cout << "GET, arguments: [userid] [productid]" << std::endl;
    std::cout << "PATCH, arguments: [userid] [productid1] [productid2] ..." << std::endl;
    std::cout << "POST, arguments: [userid] [productid1] [productid2] ..." << std::endl;
    std::cout << "help" << std::endl;
}