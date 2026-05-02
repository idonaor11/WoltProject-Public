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
            // skip empty lines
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

    
    void addUser(int id, std::vector<int> prods) {
        // Cheack if the user alreadt exist
        if (userData.count(id)) {
            userData[id].insert(userData[id].end(), prods.begin(), prods.end());
        } 
        else {
        userData[id] = prods;
        }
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