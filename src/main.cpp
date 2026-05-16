#include <iostream>
#include <string>
#include <cstring>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>

// --- PW-48: Integration with Andy's CLI components ---
#include "CLI_Andy/AndyCLI.h"
#include "CLI_Andy/CommandParser.h"
// -----------------------------------------------------

int main(int argc, char* argv[]) {
    // Default port if no argument is provided
    int port = 12345; 
    
    if (argc > 1) {
        port = std::stoi(argv[1]);
    }

    // Create a TCP Socket
    int server_fd = socket(AF_INET, SOCK_STREAM, 0);
    if (server_fd < 0) { // Fixed: checking for -1 (or less than 0)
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

    //  Initialize CLI component outside the communication loop 
    CommandParser parser; 
    AndyCLI andyCli(parser); 

    std::cout << "Wolt TCP Server is running and listening on port " << port << "..." << std::endl;

    // Loop to keep the server alive and accept clients (Fixed: single clean loop)
    while (true) {
        sockaddr_in client_address{};
        socklen_t client_len = sizeof(client_address);
        
        int client_fd = accept(server_fd, (struct sockaddr*)&client_address, &client_len);
        if (client_fd < 0) {
            std::cerr << "Accept failed" << std::endl;
            continue;
        }

        std::cout << "New client connected from " << inet_ntoa(client_address.sin_addr) << std::endl;
        
        // Handle client communication protocol
        char buffer[1024];
        std::string stream_accumulator = "";
 
        while (true) {
            // Clear the buffer before reading
            memset(buffer, 0, sizeof(buffer));
            
            // Read raw bytes from the client socket
            ssize_t bytes_received = recv(client_fd, buffer, sizeof(buffer) - 1, 0);

            if (bytes_received < 0) {
                std::cerr << "Read error occurred on client socket" << std::endl;
                break; 
            }
            if (bytes_received == 0) {
                std::cout << "Client disconnected gracefully" << std::endl;
                break; 
            }
              
            // Keep collecting inputs from the user 
            stream_accumulator += std::string(buffer, bytes_received);

            // If we see newline we understand that we have a complete command to process
            size_t newline_pos;
            while ((newline_pos = stream_accumulator.find('\n')) != std::string::npos) {
                // Extract the command substring (excluding the \n)
                std::string command = stream_accumulator.substr(0, newline_pos);
                
                // Clean up carriage returns (\r) if client sends \r\n (e.g., from telnet/nc)
                if (!command.empty() && command.back() == '\r') {
                    command.pop_back();
                }

                // Log the successfully parsed message
                std::cout << "[Protocol Parser] Executing command: " << command << std::endl;

                // --- PW-48: Pass the raw string to Andy's component and get the response ---
                // We forward the command to the processing engine and capture its output
                std::string app_response = andyCli.processRawCommand(command);

                // Append newline delimiter so our Python client knows where the response ends
                std::string network_response = app_response + "\n";
                send(client_fd, network_response.c_str(), network_response.length(), 0);
                // ---------------------------------------------------------------------------

                // Erase the processed message from the accumulator
                stream_accumulator.erase(0, newline_pos + 1);
            }
        }

        // Close the client socket when exiting the communication loop
        close(client_fd);
    }

    close(server_fd);
    return 0;
}