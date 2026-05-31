#ifndef INTERFACE_RECOMMENDER
#define INTERFACE_RECOMMENDER
#include <vector>
#include <map>
class InterfaceRecommender {
public : 

// our interface for the recommend function 
virtual std::vector<int> recommend ( int userId, int productId) = 0 ;


// destructor function 
virtual ~InterfaceRecommender() = default ; 
};

#endif


#ifndef IDATA_PROVIDER_H
#define IDATA_PROVIDER_H

#include <vector>


class InterfaceDataProvider {
public:

    virtual ~InterfaceDataProvider() = default;

    //general function to get the user ids by an array
    virtual std::vector<int> getAllUserIds() const = 0;

    // general function to get the user products by an id 
    virtual std::vector<int> getProductsByUserId(int userId) const = 0;

       // in case i would want to get the full data base as it is 
    virtual const std::map<int, std::vector<int>>& getFullDatabase() const = 0;
};

#endif
