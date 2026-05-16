#ifndef STATUS_RESPONSE_COMMAND_H
#define STATUS_RESPONSE_COMMAND_H

#include "Command.h"
#include <string>

class StatusResponseCommand : public Command {
public:
    StatusResponseCommand(const std::string& status);
    std::string getName() const override;
    void execute() override; // חוזר להיות void ומקבל override תקין

private:
    std::string _status;
};

#endif