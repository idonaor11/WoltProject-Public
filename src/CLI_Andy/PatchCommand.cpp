#include "PatchCommand.h"
#include <iostream>

void PatchCommand::execute() {
    // הפעלת לוגיקת העדכון שעידו בנה ב-Storage
    if (_storage.updateUser(_userId, _productIds)) {
        // הדפסה לפרוטוקול הרשת כפי שנדרש בהנחיות
        std::cout << "204 No Content" << std::endl;
    } else {
        std::cout << "400 Bad Request" << std::endl;
    }
}