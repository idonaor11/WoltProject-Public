#include <gtest/gtest.h>
#include "FileStorage.h"
#include <fstream>
#include <vector>


// SANITY TEST
TEST(storageTest, checkGetters) {
    std::string path = "data/test_getters.txt";
    FileStorage storage(path);
    storage.addUser(10, {100,120});
    std::ifstream file(path); // search in data file named users.txt.
    EXPECT_TRUE(file.good()); // return true if the file is exist.
    file.close();
}

// NEGATIVE TEST - cheack how the system handles with invalid state,
//  such as search as searching for a user that doesn't exist.
TEST(FileStoragePersistence, NegativeUserNotFound) {
    // we use another path to avoid conflict with the other test.
    std::string path = "data/test_negative_user_not_found.txt";
    FileStorage storage(path);
    // Should return an empty vector instead of crashing.
    std::vector<int> result = storage.getProductsByUserId(9999999); 
    EXPECT_TRUE(result.empty());
}

// Verify that invalid IDs are not loaded.
TEST(FileStorageTest, NegativeInvalidUserID) {
    // we use another path to avoid conflict with the other test.
    std::string path = "data/test_negative_invalid_user_id.txt";
    FileStorage storage(path);
    storage.addUser(-1, {100, 200});

    FileStorage loader(path);
    loader.loadData();
    
    // The loaded map should be empty
    EXPECT_TRUE(loader.getFullDatabase().empty());
}

// BOUNDARY TEST
// Check when the map is empty.
TEST(FileStoragePersistence, BoundaryEmptyStorage) {
    // we use another path to avoid conflict with the other test.
    std::string path = "data/test_boundary.txt";
    FileStorage storage(path);
    // save empty map
    storage.saveData();
    std::ifstream file(path);
    EXPECT_TRUE(file.good());
    file.close();
}

// Check the add user when the user id already exist.
TEST(FileStorageTest, UserIsAlreadyExist) {
    // we use another path to avoid conflict with the other test.
    std::string path = "data/test_user_already1_exist.txt";
    FileStorage storage(path);
    // make sure that the path is empty before the test.
    storage.deleteData();
    EXPECT_TRUE(storage.addUser(1, {100, 200}));
    // acording to POST protocol should return false if the user id already exist.
    EXPECT_FALSE(storage.addUser(1, {120, 20}));

    std::vector<int>prod = storage.getProductsByUserId(1);
    // the user should have 2 products
    EXPECT_EQ(prod.size(),2);
}


// Check if multiple users are saved and loaded correctly.
TEST(FileStorageTest, ConsistMultipleUsers) {
    std::string savePath = "data/test_consist_multiple_users.txt";
    FileStorage save(savePath);
    // Init multiple users information.
    save.addUser(1,{2,3,4,5});
    save.addUser(2,{12,13,14});
    save.addUser(3,{122,133});
    save.addUser(4,{2});


     // Load the exicting information.
    FileStorage load(savePath);
    load.loadData();

    ASSERT_EQ(load.getAllUserIds().size(), 4);
    EXPECT_EQ(load.getProductsByUserId(2).size(), 3);
    EXPECT_EQ(load.getProductsByUserId(3).size(), 2);
    EXPECT_EQ(load.getProductsByUserId(1).size(), 4);
    EXPECT_EQ(load.getProductsByUserId(4).size(), 1);
}

// Check if the user's information doesn't change when we get it from the data.
TEST(FileStorageTest, ConsistAfterRestart) {
    std::string savePath = "data/test_consist_after_restart.txt";
    // Init some user information.
    FileStorage save(savePath);
    save.addUser(1,{2,3});

    // Load the exicting information.
    FileStorage load(savePath);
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
    std::string path = "data/test_empty_storage.txt";
    FileStorage storage(path); 
    storage.saveData();
    
    FileStorage loader(path);
    loader.loadData();
    EXPECT_TRUE(loader.getFullDatabase().empty());
}

// To avoid doubles in storage.
TEST(FileStorageTest, NoDuplicateProducts) {
    std::string path = "data/test_no_duplicate_products.txt";
    FileStorage storage(path);
    storage.addUser(1, {100, 200});
    // add to the same user same product.
    storage.addUser(1, {100, 300});

    std::vector<int> prod = storage.getProductsByUserId(1);
    
    // 100 should be only one time in the product list.
    EXPECT_EQ(prod.size(), 3);
}

// cheack the updete user logic.
TEST(FileStorageTest, UpdateExistingUserPatch) {
    std::string path = "data/test_patch_logic.txt";
    FileStorage storage(path);
    // create new user.
    storage.addUser(1, {100}); 
    // update existing user should succeed
    EXPECT_TRUE(storage.updateUser(1, {200, 300}));
    
    // if the user doent exist return false.
    EXPECT_FALSE(storage.updateUser(999, {500}));

    //cheack if the products actually updated.
    EXPECT_EQ(storage.getProductsByUserId(1).size(), 3);
}

// cheack the DELEATE logic
TEST(FileStorageTest, RemoveProductsLogic) {
    std::string path = "data/test_delete_logic.txt";
    FileStorage storage(path);
     storage.deleteData();
    storage.addUser(1, {10, 20, 30});

    // delete existing product from user.
    storage.removeUserProduct(1, {20});
    std::vector<int> prod = storage.getProductsByUserId(1);
    EXPECT_EQ(prod.size(), 2);

    // make sure that the product is actually removed.
    EXPECT_TRUE(std::find(prod.begin(), prod.end(), 20) == prod.end());
}

// try to delete product that isnt exist for the user. 
TEST(FileStorageTest, DeleteNonExistingProduct) {
    std::string path = "data/test_delete_non_existing_prod.txt";
    FileStorage storage(path);
    storage.deleteData(); //clear the storage before the test.
    storage.addUser(1, {10, 20});

    bool result = storage.removeUserProduct(1, {30});

    EXPECT_FALSE(result); 
    
    // make sure that the existing products are not affected.
    std::vector<int> prod = storage.getProductsByUserId(1);
    EXPECT_EQ(prod.size(), 2);
    EXPECT_EQ(prod[0], 10);
    EXPECT_EQ(prod[1], 20);
}