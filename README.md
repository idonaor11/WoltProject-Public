# WoltProject

About the Application:
C++ CLI tool for product recommendations. It suggests new items by looking at other users with similar tastes.

Technical Highlights:
Architecture: Architecture: Designed with loose coupling to keep the logic and storage components separate.
Persistence: Saves data to the data/ folder and loads it automatically every time the program starts.
TDD Approach: TDD: Built using Test-Driven Development with the gtest library.  

How to Run:
Prerequisites
Important: Docker must be **open and running** (Engine Running) before executing the following commands.

Running with Docker
1. Build the Image: "docker build -t wolt-app ."
2. Run the Application: "docker run -it wolt-app"
3. Run the Application: "docker run --rm wolt-app ./build/runTests"


![Build](Images/image.png)
![Run](Images/image1.png)
![Test](Images/image5.png) , ![](Images/image6.png)
![Help&Add&Recommend](Images/image2.png) . ![](Images/image4.png)