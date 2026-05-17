#include "DeleteCommand.h"
#include <iostream>

void DeleteCommand::execute() {
    // הפעלת לוגיקת המחיקה שעידו בנה ב-Storage ובדיקת התוצאה
    if (_storage.removeUserProduct(_userId, _productIds)) {
        // אם המחיקה הצליחה (החזיר true)
        std::cout << "204 No Content" << std::endl;
    } else {
        // אם המחיקה נכשלה (למשל, מוצר לא היה קיים אצל המשתמש)
        std::cout << "400 Bad Request" << std::endl;
    }
}