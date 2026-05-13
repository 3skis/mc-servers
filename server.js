const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const SERVERS_DIR = path.join(__dirname, 'servers');

let activeProcess = null;
let activeServerName = null;
let logsCache = []; // Historique pour l'affichage de la console

app.use(express.static('public'));
app.use(express.json());

// Création du dossier serveurs s'il n'existe pas
if (!fs.existsSync(SERVERS_DIR)) {
    fs.mkdirSync(SERVERS_DIR, { recursive: true });
}

// Liste les dossiers disponibles
app.get('/api/servers', (req, res) => {
    const servers = fs.readdirSync(SERVERS_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => ({ 
            name: dirent.name, 
            isActive: activeServerName === dirent.name 
        }));
    res.json({ servers, activeServerName });
});

// Gestion des WebSockets pour la console interactive
io.on('connection', (socket) => {
    // Envoie l'historique des logs au nouvel arrivant
    logsCache.forEach(log => socket.emit('log', log));
    socket.emit('status', { activeServerName });

    socket.on('start', (serverName) => {
        if (activeProcess) {
            socket.emit('log', "⚠️ Un serveur est déjà en cours d'exécution.\n");
            return;
        }

        const serverPath = path.join(SERVERS_DIR, serverName);
        
        // Auto-accepter l'EULA
        fs.writeFileSync(path.join(serverPath, 'eula.txt'), 'eula=true\n');

        // Recherche d'un script de démarrage (classique dans les modpacks comme ATM7)
        let cmd = 'java';
        let args = ['-Xmx4G', '-Xms1G', '-jar', 'server.jar', 'nogui'];
        
        if (fs.existsSync(path.join(serverPath, 'run.sh'))) {
            cmd = 'sh'; args = ['run.sh'];
        } else if (fs.existsSync(path.join(serverPath, 'start.sh'))) {
            cmd = 'sh'; args = ['start.sh'];
        }

        activeServerName = serverName;
        logsCache = [];
        io.emit('status', { activeServerName });
        io.emit('log', `▶️ Démarrage de ${serverName}...\n`);

        activeProcess = spawn(cmd, args, { cwd: serverPath });

        const handleLog = (data) => {
            const text = data.toString();
            logsCache.push(text);
            if (logsCache.length > 300) logsCache.shift(); // Garde les 300 dernières lignes
            io.emit('log', text);
        };

        activeProcess.stdout.on('data', handleLog);
        activeProcess.stderr.on('data', handleLog);

        activeProcess.on('close', (code) => {
            io.emit('log', `\n🛑 Serveur arrêté (Code: ${code})\n`);
            activeProcess = null;
            activeServerName = null;
            io.emit('status', { activeServerName: null });
        });
    });

    socket.on('stop', () => {
        if (activeProcess) {
            io.emit('log', "Envoi de la commande 'stop'...\n");
            activeProcess.stdin.write('stop\n');
        }
    });

    socket.on('command', (cmd) => {
        if (activeProcess) {
            io.emit('log', `> ${cmd}\n`);
            activeProcess.stdin.write(cmd + '\n');
        } else {
            socket.emit('log', "Aucun serveur n'est en cours.\n");
        }
    });
});

server.listen(3000, () => console.log('Manager en ligne sur le port 3000'));