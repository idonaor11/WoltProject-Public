#include "StatusResponseCommand.h"
#include <iostream>

StatusResponseCommand::StatusResponseCommand(const std::string& status) : _status(status) {}

std::string StatusResponseCommand::getName() const {
    return "status_response";
}

void StatusResponseCommand::execute() {
    // Print standard output, stream capture mechanism handles it
    std::cout << _status << std::endl;
}