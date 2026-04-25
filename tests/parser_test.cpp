#include <gtest/gtest.h>
#include "CommandParser.h"
#include "AddCommand.h"

TEST(CommandParserTest, ParsesHelpCommand) {
    CommandParser parser;
    auto cmd = parser.parse("help");
    
    ASSERT_NE(cmd, nullptr); 
    EXPECT_EQ(cmd->getName(), "help");
}

TEST(CommandParserTest, IgnoresInvalidInput) {
    CommandParser parser;
    auto cmd = parser.parse("invalid_command_foo");
    
    EXPECT_EQ(cmd, nullptr); // Requirement: Silent ignore 
}

// --- New Tests for ADD Command (RED Phase) ---

// Success test: one user and 3 products
TEST(CommandParserTest, ParsesAddCommandSuccess) {
    CommandParser parser;
    auto cmd = parser.parse("add 1 101 102 103");
    
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "add");
}

// Requirement check: handling multiple spaces
TEST(CommandParserTest, HandlesMultipleSpacesInAdd) {
    CommandParser parser;
    auto cmd = parser.parse("add    2      201   202");
    
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "add");
}

// Requirement check: add command must have at least one product
TEST(CommandParserTest, ReturnsNullForAddWithoutProducts) {
    CommandParser parser;
    auto cmd = parser.parse("add 1"); 
    
    EXPECT_EQ(cmd, nullptr);
}

// Requirement check: only actual space characters, no tabs
TEST(CommandParserTest, ReturnsNullForTabsInInput) {
    CommandParser parser;
    auto cmd = parser.parse("add\t1\t101");
    
    EXPECT_EQ(cmd, nullptr);
}

// Edge case check: non-numeric input in product ID
TEST(CommandParserTest, ReturnsNullForNonNumericProduct) {
    CommandParser parser;
    auto cmd = parser.parse("add 1 101 abc");
    
    EXPECT_EQ(cmd, nullptr);
}

// --- New Tests for RECOMMEND Command (RED Phase) ---

TEST(CommandParserTest, ParsesRecommendCommandSuccess) {
    /* Test valid command parsing with correct arguments */
    CommandParser parser;
    auto cmd = parser.parse("recommend 1 104");
    
    ASSERT_NE(cmd, nullptr);
    EXPECT_EQ(cmd->getName(), "recommend");
}

TEST(CommandParserTest, ReturnsNullForRecommendMissingArgs) {
    /* Ensure parser fails when an argument is missing */
    CommandParser parser;
    EXPECT_EQ(parser.parse("recommend 1"), nullptr);
}

TEST(CommandParserTest, ReturnsNullForRecommendExtraArgs) {
    /* Ensure parser fails when extra arguments are provided */
    CommandParser parser;
    EXPECT_EQ(parser.parse("recommend 1 104 999"), nullptr);
}