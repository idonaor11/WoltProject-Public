# WoltProject

About the Application:
A C++ Client-Server product recommendation system operating over a TCP connection. 
It suggests new items by looking at other users with similar tastes.
The server handles logic and data persistence, while the Python 3 client transmits commands and displays responses.

Technical Highlights:
Architecture: Architecture: Designed with loose coupling using the Command Pattern to keep logic, I/O, and storage separate. Our Ex1 design kept the system Open for Extension and Closed for Modification. Changing command names (e.g., add to POST, recommend to GET), adding new commands (PATCH, DELETE), and switching I/O from the console to TCP sockets. The only modification to closed code was updating the Command interface to return a string instead of printing directly, making future output changes seamless. Furthermore, the stateless command design ensures that supporting multiple concurrent clients in the future will only require spawning threads and adding a mutex to the FileStorage, keeping the core logic completely closed to modification.
Persistence: Saves data to the data/ folder and loads it automatically every time the program starts.
TDD Approach: TDD: Built using Test-Driven Development with the gtest library.  

How to Run:
Prerequisites
Important: Docker must be **open and running** (Engine Running) before executing the following commands.

Running with Docker
1. Build the Project: "docker-compose build"
2. Start the Server: "docker-compose up wolt-server"
3. Run the Client (in a new terminal): "python3 src/client.py 127.0.0.1 12345" 
4. Run Unit Tests: "docker run --rm wolt-app ./build/runTests"

![Build](Images/build.png)
![Run](Images/run.png)
![Test](Images/test1.png) , ![](Images/test2.png)
![Commends and errors print](Images/commandsExemp.png) , ![](Images/errorHendle.png)