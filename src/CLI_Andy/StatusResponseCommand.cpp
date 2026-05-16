#include "StatusResponseCommand.h"
#include <iostream>

StatusResponseCommand::StatusResponseCommand(const std::string& status) : _status(status) {}

std::string StatusResponseCommand::getName() const {
    return "status_response";
}

void StatusResponseCommand::execute() {
    // מדפיסים למסך כרגיל, מנגנון הלכידה כבר יתפוס את זה
    std::cout << _status << std::endl;
}