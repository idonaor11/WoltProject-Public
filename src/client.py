import socket
import sys

def main():
    # In the Docker bridge network, the service name 'wolt-server' acts as the hostname
    server_ip = "wolt-server"
    server_port = 12345
     
    # go through command-line arguments for server IP and port 
    if len(sys.argv) > 1:
        server_ip = sys.argv[1]
    if len(sys.argv) > 2:
        try:
            server_port = int(sys.argv[2])
        except ValueError:
            print("Error: Port must be an integer.")
            sys.exit(1)

        print(f"Connecting to server at {server_ip}:{server_port}...")

    
    try:
        client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        client_socket.connect((server_ip, server_port))
        print("Successfully connected to the Wolt Server!")
        print("Type your commands below (Press Ctrl+C or type 'exit' to quit):")
 
        while True:
            # read user input
            try:
                command = input("> ")
            except (EOFError, KeyboardInterrupt):
                print("\nDisconnecting...")
                break

            # Ignore empty inputs
            if not command.strip():
                continue

            if command.strip().lower() == 'exit':
                break

            #  we gotta add \n to the end of the command so the server knows when the command ends
            message = command + "\n"
            client_socket.sendall(message.encode('utf-8'))

            # Wait for the server's  response
            response = client_socket.recv(1024).decode('utf-8')
            if not response:
                print("Server closed the connection.")
                break
            
            print(f"{response.strip()}")

    except ConnectionRefusedError:
        print(f"Error: Could not connect to server at {server_ip}:{server_port}. Is the server running?")
    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        client_socket.close()
        print("Connection closed.")

if __name__ == "__main__":
    main()