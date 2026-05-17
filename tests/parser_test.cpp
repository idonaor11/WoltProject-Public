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

    // ניקוי הסטורג' לפני ואחרי כל טסט למניעת זיהום מידע בין בדיקות
    void SetUp() override {
        storage.deleteData();
    }

    void TearDown() override {
        storage.deleteData();
    }
};

// --- גנריים ---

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

// --- בדיקות עבור פקודת POST החדשה ---

TEST_F(CommandParserTest, ParsesPostCommandSuccess) {
    auto cmd = parser.parse("POST 99 101 102 103");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "post");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForPostExistingUser) {
    storage.addUser(1, {101}); // המשתמש כבר קיים
    auto cmd = parser.parse("PoST 1 102 103"); // פקודת POST למשתמש קיים צריכה להיכשל (400)
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, HandlesMultipleSpacesInPost) {
    auto cmd = parser.parse("POST    99      201   202");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "post");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForPostWithoutProducts) {
    auto cmd = parser.parse("POsT 99"); 
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForNonNumericProductInPost) {
    auto cmd = parser.parse("post 99 101 abc");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

// --- בדיקות לכידת רשת באמצעות AndyCLI Bridge ---

TEST_F(CommandParserTest, AndyCliCapturesBadRequestOutput) {
    AndyCLI andyCli(parser);
    std::string response = andyCli.processRawCommand("invalid_command_foo");
    EXPECT_EQ(response, "400 Bad Request\n");
}

TEST_F(CommandParserTest, AndyCliCapturesValidCommandOutput) {
    AndyCLI andyCli(parser);
    // פקודת GET מדפיסה כעת כותרת פרוטוקול "200 Ok\n\n" ואז את תוצאות המנוע
    std::string response = andyCli.processRawCommand("GET 1 104");
    EXPECT_EQ(response, "200 Ok\n\n101 102\n");
}

TEST_F(CommandParserTest, AndyCliCapturesOverhauledHelpOutput) {
    AndyCLI andyCli(parser);
    std::string response = andyCli.processRawCommand("help");
    
    std::string expectedOutput = 
        "  DELETE, arguments: [userid] [productid1] [productid2] ...\n"
        "  GET, arguments: [userid] [productid]\n"
        "  PATCH, arguments: [userid] [productid1] [productid2] ...\n"
        "  POST, arguments: [userid] [productid1] [productid2] ...\n"
        "  help\n";
        
    EXPECT_EQ(response, expectedOutput);
}

// --- בדיקות עבור פקודת PATCH ---

TEST_F(CommandParserTest, ParsesPatchCommandSuccess) {
    storage.addUser(1, {100}); // הזנת המשתמש לסטורג' על מנת שהבדיקה תעבור חוקיות פארסר
    auto cmd = parser.parse("PATCH 1 101 102 103");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "patch");
}

TEST_F(CommandParserTest, HandlesMultipleSpacesInPatch) {
    storage.addUser(2, {100});
    auto cmd = parser.parse("PATCH    2      201   202");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "patch");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForPatchNonExistingUser) {
    auto cmd = parser.parse("PAtCH 99 101 102"); // משתמש 99 לא קיים -> 404
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForPatchWithoutProducts) {
    storage.addUser(1, {100});
    auto cmd = parser.parse("PaTCH 1"); 
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForNonNumericProductInPatch) {
    storage.addUser(1, {100});
    auto cmd = parser.parse("patch 1 101 abc");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

// --- בדיקות עבור פקודת DELETE ---

TEST_F(CommandParserTest, ParsesDeleteCommandSuccess) {
    storage.addUser(1, {101, 102});
    auto cmd = parser.parse("DELETE 1 101 102");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "delete");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForDeleteNonExistingUser) {
    auto cmd = parser.parse("DElETE 99 101 102"); // משתמש לא קיים -> 404
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForDeleteWithoutProducts) {
    storage.addUser(1, {101});
    auto cmd = parser.parse("DeLETE 1");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}

TEST_F(CommandParserTest, ReturnsStatusResponseForNonNumericProductInDelete) {
    storage.addUser(1, {101});
    auto cmd = parser.parse("delete 1 101 xyz");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "status_response");
}