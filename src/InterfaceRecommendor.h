#ifndef INTERFACE_RECOMMENDER
#define INTERFACE_RECOMMENDER
#include <vector>
class InterfaceRecommender {
public : 

// our interface for the recommend function 
virtual std::vector<int> recommend ( int userId, int productId) = 0 ;


// destructor function 
virtual ~InterfaceRecommender() = default ; 
};

#endif
