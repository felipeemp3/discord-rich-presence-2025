// ======================
// Importaciones (siempre al inicio)
// ======================
const { app, BrowserWindow, ipcMain } = require("electron");
const { Client } = require("@xhayper/discord-rpc");
const path = require("path");
const fs = require("fs");

// ======================
// Variables globales
// ======================
let mainWindow;
let rpc = null;
let currentClientId = null;

// ======================
// Configuración de Discord RPC
// ======================
function createRpc(clientId) {
    if (rpc) {
        rpc.destroy().catch(() => {});
        rpc = null;
    }
    
    rpc = new Client({ clientId });
    
    rpc.on("ready", () => {
        console.log("✅ RPC conectado como", rpc.user.username);
    });

    return rpc.login().catch(err => {
        console.error("❌ Error al iniciar sesión en Discord RPC:", err);
    });
}

// ======================
// Configuración de la ventana principal
// ======================
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        }
    });

    mainWindow.loadFile(path.join(__dirname, "src", "index.html"));
}

// ======================
// Manejadores de IPC
// ======================

// Guardar perfil
ipcMain.on("save-profile", (event, profileData) => {
    try {
        const profilesDir = path.join(__dirname, "src", "profiles");
        
        if (!fs.existsSync(profilesDir)) {
            fs.mkdirSync(profilesDir, { recursive: true });
        }

        const profilePath = path.join(profilesDir, `${profileData.profileName}.json`);
        fs.writeFileSync(profilePath, JSON.stringify(profileData, null, 2));
        
        event.reply("profile-saved", { 
            success: true, 
            profileName: profileData.profileName 
        });
        
        console.log(`Perfil guardado: ${profilePath}`);
    } catch (error) {
        event.reply("profile-saved", { 
            success: false, 
            error: error.message 
        });
        console.error("Error al guardar perfil:", error);
    }
});

// Actualizar presencia
ipcMain.on("update-presence", async (event, presenceData) => {
    if (!rpc || currentClientId !== presenceData.clientId) {
        currentClientId = presenceData.clientId;
        await createRpc(currentClientId);
    }

    try {
        const activity = {
            largeImageKey: "logo",
            largeImageText: "Mi App",
            startTimestamp: new Date()
        };

        if (presenceData.state) activity.state = presenceData.state;
        if (presenceData.details) activity.details = presenceData.details;

        await rpc.user.setActivity(activity);
        console.log("✅ Presencia actualizada");
    } catch (error) {
        console.error("❌ Error al actualizar presencia:", error);
    }
});

// Detener presencia
ipcMain.on("stop-presence", async (event) => {
    try {
        if (rpc) await rpc.user.clearActivity();
        console.log("✅ Presencia detenida");
    } catch (error) {
        console.error("❌ Error al detener presencia:", error);
    }
});

// ======================
// Inicialización de la app
// ======================
app.whenReady().then(createWindow);

// Manejo de cierre en macOS
app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});