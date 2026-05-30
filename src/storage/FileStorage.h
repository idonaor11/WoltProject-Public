#ifndef FILE_STORAGE_H
#define FILE_STORAGE_H

#include "IUserStorage.h"
#include <map>
#include <vector>
#include <string>
#include <fstream>
#include <sstream>  
#include <algorithm>
#include "RecommandCmake/InterfaceRecommender.h"

class FileStorage : public IUserStorage {
private:
    std::map<int, std::vector<int>> userData;
    const std::string filePath;

public:
// Constructor that accepts a file path.
    FileStorage(std::string path = "data/users.txt") : filePath(path) {
        // auto loading when the object create.
        loadData();
    }


    virtual ~FileStorage() = default;

    void saveData() override {

        // Open out stream to the file.
        std::ofstream oFile(filePath);

        // If the file didnt open well, return.
        if(!oFile.is_open()) {
            return;
        }
        // Go through the map and save each valid.
        for (const auto& [userId, products] : userData) {

            // Write userId followed by its products
            oFile << userId << ":";
          for (size_t i = 0; i < products.size(); ++i) {
             oFile << products[i];
             // Add a comma between products, except for the last one
             if (i < products.size() - 1) {
                oFile << ",";
            }
        }  
            oFile << "\n";
        }
        // Close the file.
        oFile.close();                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 
    }

    void loadData() override {
        // Oprn the file for reading from data.
        std::ifstream inputFile(filePath);

        // Check if the file isn't opened
        if(!inputFile.is_open()){
            return;
        }

        // Clean the memory befor reloading;
        userData.clear();

        std::string line;
        while(std::getline(inputFile, line)) {
            // skip empty line to avoid crash.  
            if(line.empty()){
                continue;
            }
            std::stringstream stringSteam(line);
            std::string idString;

            // read id till :
            if (std::getline(stringSteam, idString, ':')) {
                int userId = std::stoi(idString);
                
                // read the products till , 
                std::string prodString;
                std::vector<int> products;
                while (std::getline(stringSteam, prodString, ',')) {
                    if (!prodString.empty()) {
                        products.push_back(std::stoi(prodString));
                    }
                }
                
                // add only valid  to the map
                if (userId > 0 && !products.empty()) {
                    userData[userId] = products;
                }
            }
        }
        // close the file to avoid memory liks.
        inputFile.close();
    }

    // check if user exist by id.
    bool userExist(int id) const override {
        return userData.count(id) > 0;
    }


    // PATCH logic - return true if the user was added, false if the user already exists or invalid input.
    bool addUser(int id, std::vector<int> prods) override {

         // return false if invalid user IDs, or empty product lists or the user already exists.
        if (id <= 0 || prods.empty() || userExist(id)) {
            return false;
        }
        // Add the user to the map and save the data.
        userData[id] = prods;
        saveData();
        return true;
    }

    // PATCH logic - return true if the user was updated, false if the user doesn't exist or invalid input.
    bool updateUser(int id, std::vector<int> prods) override {
        // return false if invalid user IDs, or empty product lists or the user doesn't exist.
        if (id <= 0 || prods.empty() || !userExist(id)) {
            return false;
        }
         //  Get the products.
        auto& userProd = userData[id];
        // Go over the new products and check if already exist.
        for (int product : prods) {

            // If isn't exist insert into the product list.
            if (std::count(userProd.begin(), userProd.end(), product) == 0) {
                userProd.push_back(product);
            }
        }
        saveData();
        return true;
    }

    // ----DELETE logic - return true if the product was removed,
    // false if the user doesn't exist or the product isn't associated with the user.
      // remove product from user.
    bool removeUserProduct(int userId, const std::vector<int>& productIdToRemove) override {
        if (!userExist(userId)) {
            return false;
        }
        auto& userProducts = userData[userId];
        // cheack if all the products to remove exist for the user.
        for (int productId : productIdToRemove) {
            if (std::find(userProducts.begin(), userProducts.end(), productId) == userProducts.end()) {
                return false; // Product not found for the user.
            }
        }

        for (int productId : productIdToRemove) {
            userProducts.erase(std::remove(userProducts.begin(), userProducts.end(), productId), userProducts.end());
        }
        saveData(); // Save the updated data after removal.
        return true;
    }

    // Deletes the user data from storage.
    void deleteData() override {
        userData.clear();
        saveData(); // Save the cleared data to the file.
    }

    // Get user's prodact by ID.
    std::vector<int> getProductsByUserId(int userId) const override {
        if (userData.count(userId)) return userData.at(userId);
        return {};
    }

    // Get all users ID's.
   std::vector<int> getAllUserIds() const override { 
    std::vector<int> ids;
    for (const auto& [id, prods] : userData) {
        ids.push_back(id);
    }
    return ids; 
}

    const std::map<int, std::vector<int>>& getFullDatabase() const override { 
        return userData; 
    }
};

#endif