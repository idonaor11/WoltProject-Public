#ifndef ANDY_CLI_H
#define ANDY_CLI_H

#include <string>
#include "CommandParser.h"

class AndyCLI {
public:
    // הקונסטרקטור שמקבל את הפארסר פעם אחת בזמן הפעלת השרת
    AndyCLI(CommandParser& parser);

    // מתודת הקישוריות מקבלת כעת פרמטר אחד בלבד, בדיוק לפי החוזה המבוקש
    std::string processRawCommand(const std::string& request);

private:
    CommandParser& _parser; // שמירת רפרנס לפארסר כמשתנה פנימי של המחלקה
};

#endif