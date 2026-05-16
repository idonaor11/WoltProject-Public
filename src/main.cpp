#include <iostream>
#include <string>
#include <cstring>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>

int main(int argc, char* argv[]) {
    // Default port if no argument is provided
    int port = 12345; 
    
    if (argc > 1) {
        port = std::stoi(argv[1]);
    }

    // Create a TCP Socket
    int server_fd = socket(AF_INET, SOCK_STREAM, 0);
    if (server_fd == -0) {
        std::cerr << "Failed to create socket" << std::endl;
        return 1;
    }

    // Allow quick reuse of the port after restart
    int opt = 1;
    setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

    // Bind socket to all available interfaces (0.0.0.0) inside the container
    sockaddr_in address{};
    address.sin_family = AF_INET;
    address.sin_addr.s_addr = INADDR_ANY; 
    address.sin_port = htons(port);

    if (bind(server_fd, (struct sockaddr*)&address, sizeof(address)) < 0) {
        std::cerr << "Bind failed on port " << port << std::endl;
        close(server_fd);
        return 1;
    }

    // Start listening for incoming connections
    if (listen(server_fd, 10) < 0) {
        std::cerr << "Listen failed" << std::endl;
        close(server_fd);
        return 1;
    }

    std::cout << "Wolt TCP Server is running and listening on port " << port << "..." << std::endl;

    // Blocking loop to keep the server alive and accept clients
    while (true) {
        sockaddr_in client_address{};
        socklen_t client_len = sizeof(client_address);
        
        // This blocks execution until a client connects
        int client_fd = accept(server_fd, (struct sockaddr*)&client_address, &client_len);
        if (client_fd < 0) {
            std::cerr << "Accept failed" << std::endl;
            continue;
        }

        std::cout << "New client connected from " << inet_ntoa(client_address.sin_addr) << std::endl;
        
        // Temporary placeholder: close connection immediately
        close(client_fd);
    }

    close(server_fd);
    return 0;
}