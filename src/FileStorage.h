#ifndef FILE_STORAGE_H
#define FILE_STORAGE_H

#include "IUserStorage.h"
#include <map>
#include <vector>
#include <string>

class FileStorage : public IUserStorage {
private:
    std::map<int, std::vector<int>> userData;
    const std::string filePath = "data/users.txt";

public:
    virtual ~FileStorage() = default;

    void saveData() override {
       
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