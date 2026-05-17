#include "DeleteCommand.h"
#include <iostream>

void DeleteCommand::execute() {
    // הפעלת לוגיקת המחיקה שעידו בנה ב-Storage
    _storage.removeUserProduct(_userId, _productIds);
    
    // הדפסת הפלט הנדרש לפי הפרוטוקול
    std::cout << "204 No Content" << std::endl;
}