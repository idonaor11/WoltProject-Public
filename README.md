# WoltProject

## About the Application
This system is a Command Line Interface (CLI) application written in C++ that serves as a product recommendation engine. [cite_start]The system analyzes user viewing history and recommends relevant products based on the similarity between users' tastes

**Technical Highlights:**
**Architecture:** Built with **Loose Coupling**, separating the recommendation logic from the storage implementation.
**Persistence:** Data is automatically saved to and loaded from the `data/` directory, ensuring that information is preserved even if the program restarts.
**TDD Approach:** Developed using Test-Driven Development (TDD) principles with the **gtest** framework.

## How to Run

### Prerequisites
* Ensure that **Docker Desktop** is installed on your machine.
* **Important:** Docker must be **open and running** (Engine Running) before executing the following commands.

### Running with Docker
1. **Build the Image:**
   ```bash
   docker build -t wolt-app .
2. **Run the Application:**
   docker run -it wolt-app
3. **Run the Application:**
   docker run --rm wolt-app ./build/runTests


![Build](Images/image.png)
![Run](Images/image1.png)
![Test](Images/image5.png) , ![](Images/image6.png)
![Help&Add&Recommend](Images/image2.png) . ![](Images/image4.png)