#include <gtest/gtest.h>
#include "FileStorage.h"
#include <fstream>
* 1. SANITY TEST (בדיקת שפיות)
 * בודק את הדרישה הבסיסית ביותר: האם קריאה ל-saveData יוצרת קובץ בדיסק[cite: 1209, 1236].
 */
TEST(FileStoragePersistence, SanityFileCreation) {
    FileStorage storage;
    storage.addMockUser(10, {101, 102}); // נתוני בדיקה
    
    storage.saveData(); 

    std::ifstream file("data/users.txt");
    EXPECT_TRUE(file.good()); // הבדיקה תעבור רק אם הקובץ קיים פיזית [cite: 1236]
    file.close();
}

/**
 * 2. NEGATIVE TEST (בדיקה שלילית)
 * בודק כיצד המערכת מתמודדת עם מצב לא תקין, כמו חיפוש משתמש שלא קיים[cite: 1211, 1246].
 */
TEST(FileStoragePersistence, NegativeUserNotFound) {
    FileStorage storage;
    // מצפים לקבל וקטור ריק ולא קריסה של התוכנית
    std::vector<int> result = storage.getProductsByUserId(9999);
    EXPECT_TRUE(result.empty());
}

/**
 * 3. BOUNDARY TEST (בדיקת קצה)
 * בודק מצבי קצה, למשל שמירה כשהמפה ריקה לחלוטין[cite: 1213, 1253].
 */
TEST(FileStoragePersistence, BoundaryEmptyStorage) {
    FileStorage storage; 
    // שמירה ללא נתונים בכלל
    storage.saveData();
    
    std::ifstream file("data/users.txt");
    EXPECT_TRUE(file.good());
    file.close();
}

// הערה: אם אתם מאחדים קבצים, רק main אחד צריך להכיל את InitGoogleTest
#ifndef RUNNING_ALL_TESTS
int main(int argc, char **argv) {
    ::testing::InitGoogleTest(&argc, argv); // אתחול gtest [cite: 1236]
    return RUN_ALL_TESTS();
}
#endif