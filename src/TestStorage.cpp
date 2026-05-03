#include <gtest/gtest.h>
#include "FileStorage.h"
#include <fstream>
#include <vector>


// SANITY TEST
TEST(storageTest, checkGetters) {
    FileStorage storage;
    storage.addUser(10, {100,120});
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

// Verify that invalid IDs are not loaded.
TEST(FileStorageTest, NegativeInvalidUserID) {
    FileStorage storage;
    storage.addUser(-1, {100, 200});

    FileStorage loader;
    loader.loadData();
    
    // The loaded map should be empty
    EXPECT_TRUE(loader.getFullDatabase().empty());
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

// Check the add user when the user id already exist.
TEST(FileStorageTest, UserIsAlreadyExist) {
    FileStorage storage;
    storage.addUser(1, {100, 200});
    storage.addUser(1, {120, 20});

    std::vector<int>prod = storage.getProductsByUserId(1);
    // the user should have 4 products
    EXPECT_EQ(prod.size(),4);
    EXPECT_EQ(prod[0], 100);
    EXPECT_EQ(prod[1], 200);
    EXPECT_EQ(prod[2], 120);
    EXPECT_EQ(prod[3], 20);
}


// Check if multiple users are saved and loaded correctly.
TEST(FileStorageTest, ConsistMultipleUsers) {
    // Init multiple users information.
    FileStorage save;
    save.addUser(1,{2,3,4,5});
    save.addUser(2,{12,13,14});
    save.addUser(3,{122,133});
    save.addUser(4,{2});


     // Load the exicting information.
    FileStorage load;
    load.loadData();

    ASSERT_EQ(load.getAllUserIds().size(), 4);
    EXPECT_EQ(load.getProductsByUserId(2).size(), 3);
    EXPECT_EQ(load.getProductsByUserId(3).size(), 2);
    EXPECT_EQ(load.getProductsByUserId(1).size(), 4);
    EXPECT_EQ(load.getProductsByUserId(4).size(), 1);
}

// Check if the user's information doesn't change when we get it from the data.
TEST(FileStorageTest, ConsistAfterRestart) {
    // Init some user information.
    FileStorage save;
    save.addUser(1,{2,3});

    // Load the exicting information.
    FileStorage load;
    load.loadData();

    // We cheack the consistency.
    std::vector<int> loadad = load.getProductsByUserId(1);
    ASSERT_EQ(loadad.size(), 2);
    EXPECT_EQ(loadad[0], 2);
    EXPECT_EQ(loadad[1], 3);
}

// Ensure the system doesn't crash if loadData is called without an existing file
TEST(FileStorageTest, LoadNonExistentFile) {
    // We  use a nonexistent path 
    FileStorage storage("data/non_existent_file.txt");
    
    // Should return without crashing 
    EXPECT_NO_THROW(storage.loadData());
    EXPECT_TRUE(storage.getFullDatabase().empty());
}

// Empty storage
TEST(FileStorageTest, ReloadEmptyStorage) {
    FileStorage storage; 
    storage.saveData();
    
    FileStorage loader;
    loader.loadData();
    EXPECT_TRUE(loader.getFullDatabase().empty());
}

// To avoid doubles in storage.
TEST(FileStorageTest, NoDuplicateProducts) {
    FileStorage storage;
    storage.addUser(1, {100, 200});
    // add to the same user same product.
    storage.addUser(1, {100, 300});

    std::vector<int> prod = storage.getProductsByUserId(1);
    
    // 100 should be only one time in the product list.
    EXPECT_EQ(prod.size(), 3);
}


#ifndef RUNNING_ALL_TESTS
int main(int argc, char **argv) {
    ::testing::InitGoogleTest(&argc, argv); 
    return RUN_ALL_TESTS();
}
#endif