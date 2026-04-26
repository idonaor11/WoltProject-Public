#include <gtest/gtest.h>
#include "FileStorage.h"
#include <fstream>
#include <vector>


// SANITY TEST
TEST(storageTest, checkGetters) {
    FileStorage storage;
    storage.addMockUser(10, {100,120});
    storage.saveData();
    std::ifstream file("data/users.txt"); // search in data file named users.txt.
    EXPECT_TRUE(file.good()); // return true if the file is exist.
    file.close();
}

// NEGATIVE TEST - cheack how the system handles with invalid state,
//  such as search as searching for a user that doesn't exist.
TEST(FileStoragePersistence, NegativeUserNotFound) {
    FileStorage storage;
    // Should return an empty vector instead of crashing.
    std::vector<int> result = storage.getProductsByUserId(9999999); 
    EXPECT_TRUE(result.empty());
}

// BOUNDARY TEST
// Check when the map is empty.
TEST(FileStoragePersistence, BoundaryEmptyStorage) {
    FileStorage storage; 
    // save empty map
    storage.saveData();
    std::ifstream file("data/users.txt");
    EXPECT_TRUE(file.good());
    file.close();
}


#ifndef RUNNING_ALL_TESTS
int main(int argc, char **argv) {
    ::testing::InitGoogleTest(&argc, argv); 
    return RUN_ALL_TESTS();
}
#endif