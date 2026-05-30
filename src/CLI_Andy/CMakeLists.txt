
add_library(CLILib
    CommandParser.cpp
    HelpCommand.cpp
    GetCommand.cpp
    PostCommand.cpp
    PatchCommand.cpp
    AndyCLI.cpp
    StatusResponseCommand.cpp
    DeleteCommand.cpp
)

target_include_directories(CLILib PUBLIC .)
target_link_libraries(CLILib PUBLIC StorageLib)