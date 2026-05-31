#include <map>
#include <vector>
#include "InterfaceRecommender.h"

class MockDataProvider : public InterfaceDataProvider {
    // class that helps checking if the recmommend logic is fine 
public:
    
    std::map<int, std::vector<int>> mockUsers;
     
    void addMockUser(int id, std::vector<int> products) {
        mockUsers[id] = products;
    }

    
    std::vector<int> getAllUserIds() const override {
        std::vector<int> ids;
        for (auto const& [id, products] : mockUsers) ids.push_back(id);
        return ids;
    }

    std::vector<int> getProductsByUserId(int userId) const override {
        if (mockUsers.count(userId)) return mockUsers.at(userId);
        return {};
    }

    const std::map<int, std::vector<int>>& getFullDatabase() const override {
        return mockUsers;
    }
};