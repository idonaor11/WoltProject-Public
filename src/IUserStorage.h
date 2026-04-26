#ifndef IUserStorage
#define IUserStorage
#include <vector>
#include <map>
#include "InterfaceRecommendor.h"

class IUserStorage : public InterfaceDataProvider {
   public:
    // Destructor 
    virtual ~IUserStorage() = default;

    // Saves the user data to storage.
    virtual void saveData() = 0;
    
    // Loads the user data from storage.
    virtual void loadData() = 0;
};

#endif