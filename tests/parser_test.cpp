#include <gtest/gtest.h>
#include "CLI_Andy/CommandParser.h"
#include "storage/FileStorage.h"
#include "RecommandCmake/InterfaceRecommender.h"


class MockRecommender : public InterfaceRecommender {
public:
    std::vector<int> recommend(int userId, int productId) override {
        return {101, 102}; // מחזיר נתונים פיקטיביים לטסט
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
    EXPECT_EQ(cmd, nullptr); 
}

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
    EXPECT_EQ(cmd, nullptr);
}

TEST_F(CommandParserTest, ReturnsNullForTabsInInput) {
    auto cmd = parser.parse("add\t1\t101");
    EXPECT_EQ(cmd, nullptr);
}

TEST_F(CommandParserTest, ReturnsNullForNonNumericProduct) {
    auto cmd = parser.parse("add 1 101 abc");
    EXPECT_EQ(cmd, nullptr);
}

// --- Tests for RECOMMEND Command ---

TEST_F(CommandParserTest, ParsesRecommendCommandSuccess) {
    auto cmd = parser.parse("recommend 1 104");
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "recommend");
}

TEST_F(CommandParserTest, ReturnsNullForRecommendMissingArgs) {
    EXPECT_EQ(parser.parse("recommend 1"), nullptr);
}

TEST_F(CommandParserTest, ReturnsNullForRecommendExtraArgs) {
    EXPECT_EQ(parser.parse("recommend 1 104 999"), nullptr);
}