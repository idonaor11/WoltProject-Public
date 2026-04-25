#include <gtest/gtest.h>
#include "CommandParser.h"

TEST(CommandParserTest, ParsesHelpCommand) {
    CommandParser parser;
    auto cmd = parser.parse("help"); // Corrected: help is a string
    
    ASSERT_NE(cmd, nullptr); 
    EXPECT_EQ(cmd->getName(), "help");
}

TEST(CommandParserTest, IgnoresInvalidInput) {
    CommandParser parser;
    auto cmd = parser.parse("invalid_command_foo");
    
    EXPECT_EQ(cmd, nullptr);
}