#ifndef FILE_STORAGE_H
#define FILE_STORAGE_H

#include "IUserStorage.h"
#include <map>
#include <vector>
#include <string>
#include <fstream>

class FileStorage : public IUserStorage {
private:
    std::map<int, std::vector<int>> userData;
    const std::string filePath = "data/users.txt";

public:
// Constructor that accepts a file path.
    FileStorage(std::string path = "data/users.txt") : filePath(path) {}

    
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
            
            // Skip invalid user IDs, or empty product lists.
            if (userId <= 0 || products.empty()) {
                continue; // Skip this entry and move to the next one
            }

            // Write userId followed by its products
            oFile << userId << ":";
            for (size_t i = 0; i < products.size(); ++i) {
                // Add a comma between products, except for the last one
                oFile << products[i] << (i == products.size() - 1 ? "" : ",");
            }
            oFile << "\n";
        }

        // Close the file.
        oFile.close(); 
    }

    void loadData() override {}

    void addMockUser(int id, std::vector<int> prods) {
        userData[id] = prods;
    }

    std::vector<int> getProductsByUserId(int userId) const override {
        if (userData.count(userId)) return userData.at(userId);
        return {};
    }

    std::vector<int> getAllUserIds() const override { return {}; }
    const std::map<int, std::vector<int>>& getFullDatabase() const override { return userData; }
};

#endif