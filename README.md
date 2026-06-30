# Wolt Project 3 — Distributed Food‑Delivery & Recommendation System

A four‑tier food‑ordering platform built as an academic systems project. It combines a
low‑level **C++ TCP recommendation engine**, a **Node.js / Express MVC backend** backed by
**MongoDB**, a **React** single‑page web client, and a **React Native (Expo)** mobile app.

> **Authors:** Ilay Helfgott · Andashaw Tefalet · Ido Naor
> **Repository:** https://github.com/AndyTefalet/WoltProject3.git (Branch: `assignment_5`)

### ⚠️ Important 
The final deliverables for this submission are located **exclusively** on the `assignment_5` branch. 
Please ensure you switch to this branch before building or evaluating the environment: `git checkout assignment_5`

---

## 📚 Technical Documentation (Wiki)
For detailed architecture, API specs, database schemas, and component breakdown, please refer to the project **[GitHub Wiki](https://github.com/AndyTefalet/WoltProject3/wiki)** (mirrored under the `wiki/` directory in this repository):
* [Architecture Overview](wiki/01-Architecture-Overview.md)
* [Docker & Execution](wiki/02-Docker-and-Execution.md)
* [C++ Recommendation Server](wiki/03-Cpp-Recommendation-Server.md)
* [Node.js Backend API](wiki/04-Nodejs-Backend-API.md)
* [Database Schemas](wiki/05-Database-Schemas.md)
* [Frontends (Web & Mobile)](wiki/06-Frontends.md)

---

## Screenshots

| | |
|---|---|
| Login | ![Login](Images/login.png) |
| Register | ![Register](Images/register.png) |
| Home — Manager | ![Home manager](Images/homem.png) |
| Home — Customer | ![Home customer](Images/homeCustomer.png) |
| Restaurant Menu | ![Menu](Images/menu.png) |
| Dark Mode | ![Dark](Images/dark.png) |
| Add Restaurant | ![Add restaurant](Images/addR.png) |
| Add Meal | ![Add meal](Images/addM.png) |
| Order History | ![History](Images/history.png) |

---

## Team Workflow (JIRA & Git)

The development process was strictly managed using **JIRA** via Agile Sprints, ensuring organized teamwork and continuous integration.
- **JIRA:** Work was divided into Epics, User Stories, and Tasks. We held regular status meetings (at least twice a week), assigned tasks to specific team members before work began, and tracked progress through designated states (To Do, In Progress, Code Review, Done). Blockers between tasks were actively mapped.
- **Git & GitHub:** We enforced a strict **Feature Branch** workflow. Every task had a dedicated branch corresponding to its JIRA issue. Code was merged into the main branch exclusively via **Pull Requests (PRs)**. A mandatory Code Review phase was enforced, meaning the team member who opened the PR could not approve it themselves—approval from another team member was required before merging.

---

### System Execution Instructions

**Prerequisites:**
* **Docker & Docker Compose:** Must be installed and actively running on your machine.
* **Node.js:** Required to run the React Native/Expo environment.
* **Android Emulator:** Recommended for evaluation (via Android Studio). 

**Step 1: Initialize Backend & Infrastructure**
1. Open a terminal in the root directory of the project.
2. Execute the following command to build and launch MongoDB, the Node.js Backend, and the C++ Recommendation Server:
   ```bash
   docker compose up --build
   ```
3. Wait until the terminal output confirms that the backend servers are running and listening. Do not close this terminal.

**Step 2: Initialize Mobile Application**
1. Open a **second** terminal in the root directory of the project, then navigate to the mobile directory:
   ```bash
   cd mobile
   ```
2. Install all required dependencies before the first run:
   ```bash
   npm install
   ```
3. Start the Expo Metro Bundler. The `-c` flag is mandatory to clear the cache and ensure the app dynamically binds to your local machine's IP address:
   ```bash
   npx expo start -c
   ```

**Step 3: Launch and View the App**
* **Via Android Emulator (Recommended for Graders):** Once the Expo server is running in the second terminal, simply press `a` on your keyboard. This will automatically inject and open the app in your active Android Emulator.
* **Via Physical Device:** Ensure your smartphone is connected to the exact same private Wi-Fi network as your host machine (e.g., a home router or mobile hotspot). Warning: Do not use public or university Wi-Fi networks, as they typically enforce Client Isolation and will block the connection. Open the Expo Go app and scan the QR code generated in the terminal.
