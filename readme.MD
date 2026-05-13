# ⛏️ Minecraft Modpack Server Manager

A lightweight, autonomous, and Dockerized web interface to effortlessly manage, start, stop, and monitor your Minecraft servers and modpacks. 

This project runs inside a single Docker container that embeds both Node.js (for the web interface) and Java 17 (for running modern Minecraft environments), making it the perfect self-hosted solution for managing heavy modpacks.

## ✨ Features

* **📦 Unified Environment:** Java 17 and Node.js bundled together. No need to pollute your host machine.
* **🔄 Hot-Swapping Servers:** Drop your server folders (e.g., `ALLTHEMOD7`, `Vanilla`) into the mounted volume and start them on the fly.
* **🖥️ Real-Time Interactive Console:** Stream server logs live and send commands (like `/op`, `/say`) directly from your browser using WebSockets.
* **📱 Responsive Design:** Features a clean side-navigation menu on desktop that seamlessly transitions into an ergonomic bottom-bar navigation on mobile devices.
* **📜 Auto-EULA:** Automatically accepts the Minecraft EULA for you upon starting a server.
* **🚀 Modpack Ready:** Automatically detects and runs `start.sh` or `run.sh` scripts typically provided by major modpacks.

---

## 🛠️ Project Structure

```text
.
├── docker-compose.yml   # Docker configuration and volume mapping
├── Dockerfile           # Builds the Node.js + Java 17 image
├── package.json         # Node.js dependencies (Express, Socket.io)
├── server.js            # Backend server & Minecraft process manager
├── public/
│   └── index.html       # Frontend web interface
└── serveurs/            # 📁 Your server directories go here!
```

---

## 🚀 Installation & Usage

### 1. Start the Manager

Clone or download this repository, then start the container using Docker Compose:

```bash
docker-compose up --build -d
```

This will create a `serveurs` directory in your current folder.

### 2. Add Your Servers

Simply drag and drop your Minecraft server folders into the newly created `serveurs` directory. 

For example, to install **AllTheMods 7**:

1. Download the ATM7 server pack.
2. Extract it into a folder named `ALLTHEMOD7`.
3. Move the `ALLTHEMOD7` folder into the `./serveurs/` directory.
*(Ensure your folder contains the standard server files, especially the `start.sh`, `run.sh`, or `server.jar` file).*

### 3. Access the Dashboard

Open your web browser and navigate to:
👉 **`http://localhost:3000`**

From there, you will see your available servers. Click **"Démarrer" (Start)** on the one you want to play, and the interface will automatically switch to the real-time console view so you can watch the boot sequence.

---

## ⚙️ Ports Configuration

By default, the `docker-compose.yml` exposes two ports:

* **`3000`**: The web interface (HTTP).
* **`25565`**: The default Minecraft server port (TCP/UDP).

If you wish to change these, simply edit the `ports` section in your `docker-compose.yml` file.

---

## 💻 Tech Stack

* **Backend:** Node.js, Express
* **Frontend:** HTML5, CSS3, Vanilla JavaScript
* **Real-time Communication:** Socket.io
* **Containerization:** Docker, Docker Compose
* **Runtime:** OpenJDK 17 (Java)
  