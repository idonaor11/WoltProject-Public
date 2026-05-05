# Define the Storage component as an INTERFACE library.
add_library(StorageLib INTERFACE)

# Export the current directory so other modules can use #include "FileStorage.h"
target_include_directories(StorageLib INTERFACE .)


# Locate the GTest package on the system 
add_executable(storage_tests TestStorage.cpp)

# Connectivity: Link the test executable with our library and the GTest framework
target_link_libraries(storage_tests PRIVATE 
    StorageLib 
    gtest        
    gtest_main  
)

target_link_libraries(StorageLib INTERFACE RecommandLib)