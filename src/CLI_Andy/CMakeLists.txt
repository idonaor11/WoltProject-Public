
add_library(CLILib
    CommandParser.cpp
    HelpCommand.cpp
    RecommendCommand.cpp
    AddCommand.cpp
)

target_include_directories(CLILib PUBLIC .)
target_link_libraries(CLILib PUBLIC StorageLib)