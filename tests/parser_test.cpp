#include <gtest/gtest.h>
#include "CLI_Andy/CommandParser.h"
#include "storage/FileStorage.h"
#include "RecommandCmake/InterfaceRecommender.h"
#include "CLI_Andy/AndyCLI.h"


class MockRecommender : public InterfaceRecommender {
public:
    std::vector<int> recommend(int userId, int productId) override {
        return {101, 102}; 
    }
};


class CommandParserTest : public ::testing::Test {
protected:
    FileStorage storage{"test_users.txt"}; 
    MockRecommender mockEngine;
    CommandParser parser{storage, mockEngine}; 
};


TEST_F(CommandParserTest, ParsesHelpCommand) {
    auto cmd = parser.parse("help");
    
    ASSERT_NE(cmd, nullptr); 
    EXPECT_EQ(cmd->getName(), "help");
}

TEST_F(CommandParserTest, IgnoresInvalidInput) {
    auto cmd = parser.parse("invalid_command_foo");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}


/*
// --- Tests for ADD Command ---

TEST_F(CommandParserTest, ParsesAddCommandSuccess) {
    auto cmd = parser.parse("add 1 101 102 103");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "add");
}

TEST_F(CommandParserTest, HandlesMultipleSpacesInAdd) {
    auto cmd = parser.parse("add    2      201   202");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "add");
}

TEST_F(CommandParserTest, ReturnsNullForAddWithoutProducts) {
    auto cmd = parser.parse("add 1"); 
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsNullForTabsInInput) {
    auto cmd = parser.parse("add\t1\t101");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsNullForNonNumericProduct) {
    auto cmd = parser.parse("add 1 101 abc");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

// --- Tests for RECOMMEND Command ---

TEST_F(CommandParserTest, ParsesRecommendCommandSuccess) {
    auto cmd = parser.parse("recommend 1 104");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "recommend");
}

TEST_F(CommandParserTest, ReturnsNullForRecommendMissingArgs) {
    auto cmd = parser.parse("recommend 1");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsNullForRecommendExtraArgs) {
    auto cmd = parser.parse("recommend 1 104 999");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

*/

// --- Tests for AndyCLI Bridge and Output Capture (PW-103) ---

// טסט 1: בדיקה שמקרה של שגיאה (400) נלכד בצינור ומוחזר כסטרינג עם ירידת שורה
TEST_F(CommandParserTest, AndyCliCapturesBadRequestOutput) {
    AndyCLI andyCli(parser);
    
    std::string response = andyCli.processRawCommand("invalid_command_foo");
    
    // מוודאים שמנגנון הלכידה החזיר את המחרוזת המדויקת מה-Buffer
    EXPECT_EQ(response, "400 Bad Request\n");
}

// טסט 2: בדיקה שפקודה תקינה שמדפיסה ל-cout (כמו recommend) נלכדת במלואה ומחזירה סטרינג
TEST_F(CommandParserTest, AndyCliCapturesValidCommandOutput) {
    AndyCLI andyCli(parser);
    
    // ה-MockRecommender מוגדר להחזיר {101, 102}
    // מתודת ה-execute של RecommendCommand מדפיסה אותם עם רווחים וירידת שורה בסוף
    std::string response = andyCli.processRawCommand("recommend 1 104");
    
    // מוודאים שכל מה שהודפס ל-cout נלכד בהצלחה והפך למחרוזת החזר רשת
    EXPECT_EQ(response, "101 102\n");
    //EXPECT_EQ(response, "500\n");
}

// --- Tests for Overhauled Help Command Output Format (PW-87 / PW-83) ---

TEST_F(CommandParserTest, AndyCliCapturesOverhauledHelpOutput) {
    // 1. יצירת מופע של רכיב הגישור והזרקת הפארסר לתוכו
    AndyCLI andyCli(parser);
    
    // 2. הרצת פקודת העזרה הגולמית. המתודה תלכוד את פלט ה-std::cout ותחזיר אותו כסטרינג
    std::string response = andyCli.processRawCommand("help");
    
    // 3. הגדרת הפלט המדויק המצופה מהפרוטוקול החדש:
    //    - סדר אלפביתי קשיח (DELETE, GET, PATCH, POST, help בסוף)
    //    - תחילית נקודתיים מפורשת אחרי המילה arguments:
    //    - ירידת שורה (\n) בסוף כל שורת הדפסה
    std::string expectedOutput = 
        "  DELETE, arguments: [userid] [productid1] [productid2] ...\n"
        "  GET, arguments: [userid] [productid]\n"
        "  PATCH, arguments: [userid] [productid1] [productid2] ...\n"
        "  POST, arguments: [userid] [productid1] [productid2] ...\n"
        "  help\n";
        
    // 4. השוואה ואימות של שוויון מוחלט בין הסטרינג שנלכד לבין הגדרת הפרוטוקול
    EXPECT_EQ(response, expectedOutput);
}

// --- Tests for PATCH Command (PW-90) ---#############################################################

// בדיקה 1: פקודת PATCH תקינה עם מספר מוצרים מפורקת בהצלחה
TEST_F(CommandParserTest, ParsesPatchCommandSuccess) {
    auto cmd = parser.parse("PATCH 1 101 102 103");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "patch");
}

// בדיקה 2: הפארסר יודע להתמודד עם רווחים כפולים או מיותרים בתוך פקודת PATCH
TEST_F(CommandParserTest, HandlesMultipleSpacesInPatch) {
    auto cmd = parser.parse("PATCH    2      201   202");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "patch");
}

// בדיקה 3: מקרה קצה - אם שלחו PATCH עם מזהה משתמש אבל בלי אף מוצר, זו שגיאת מבנה (400)
TEST_F(CommandParserTest, ReturnsStatusResponseForPatchWithoutProducts) {
    auto cmd = parser.parse("PATCH 1"); 
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

// בדיקה 4: מקרה קצה - אם אחד ממזהי המוצרים אינו מספר, זו שגיאת מבנה (400)
TEST_F(CommandParserTest, ReturnsStatusResponseForNonNumericProductInPatch) {
    auto cmd = parser.parse("PATCH 1 101 abc");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}