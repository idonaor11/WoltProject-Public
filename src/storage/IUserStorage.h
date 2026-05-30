#ifndef I_USER_STORAGE_H
#define I_USER_STORAGE_H
#include <vector>
#include <map>
#include "RecommandCmake/InterfaceRecommender.h"
class IUserStorage : public InterfaceDataProvider {
   public:
    // Destructor 
    virtual ~IUserStorage() = default;

    // Saves the user data to storage.
    virtual void saveData() = 0;
    
    // Loads the user data from storage.
    virtual void loadData() = 0;

    // Adds a new user.
    virtual bool addUser(int id, std::vector<int> prods) = 0;
    
    // Updates an existing user. 
    virtual bool updateUser(int id, std::vector<int> prods) = 0;

    //check if user exist by id.
    virtual bool userExist(int id) const = 0;

    // remove product from user.
    virtual bool removeUserProduct(int userId, const std::vector<int>& productIdToRemove) = 0;

    // Deletes the user data from storage.
    virtual void deleteData() = 0;
};
#endif