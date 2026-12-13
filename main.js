
const {
  app,
  BrowserWindow,
  shell,
  ipcMain
} = require("electron");

const { autoUpdater } = require("electron-updater");
const log = require("electron-log");
const express = require("express");
const path = require("path");

log.transports.file.level = "info";

const server = express();
const PORT = 3175;

server.use(express.static(__dirname));

let mainWindow;
let httpServer;

// Send update information to the renderer
function sendToRenderer(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data);
  }
}

// Install downloaded update when user clicks the button
ipcMain.on("install-update", () => {
  if (app.isPackaged) {
    autoUpdater.quitAndInstall();
  }
});

// Auto updater setup
function setupAutoUpdater() {
  if (!app.isPackaged) {
    return;
  }

  autoUpdater.logger = log;
  autoUpdater.logger.transports.file.level = "info";

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = false;

  autoUpdater.on("checking-for-update", () => {
    log.info("Checking for updates...");
  });

  autoUpdater.on("update-available", (info) => {
    log.info("New update available:", info.version);

    sendToRenderer("update-available", {
      version: info.version
    });
  });

  autoUpdater.on("update-not-available", () => {
    log.info("Application is up to date.");
  });

  autoUpdater.on("download-progress", (progress) => {
    const percent = Math.round(progress.percent);

    log.info(`Downloading update: ${percent}%`);

    sendToRenderer("download-progress", {
      percent
    });
  });

  autoUpdater.on("update-downloaded", (info) => {
    log.info("Update downloaded:", info.version);

    sendToRenderer("update-downloaded", {
      version: info.version
    });
  });

  autoUpdater.on("error", (error) => {
    log.error("Auto update error:", error);

    sendToRenderer("update-error", error.message);
  });

  autoUpdater.checkForUpdates().catch((error) => {
    log.error("Update check failed:", error);

    sendToRenderer("update-error", error.message);
  });
}

// Create application window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    icon: path.join(__dirname, "build", "icon.ico"),
    title: "Vision Center | Lion Soft",
    autoHideMenuBar: true,

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (
      url.startsWith("https://") ||
      url.startsWith("http://")
    ) {
      shell.openExternal(url);
    }

    return { action: "deny" };
  });

  mainWindow.loadURL(
    `http://127.0.0.1:${PORT}/admin/management.html`
  );

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Start application
app.whenReady().then(() => {
  httpServer = server.listen(PORT, "127.0.0.1", () => {
    createWindow();
    setupAutoUpdater();
  });
});

// Close application
app.on("window-all-closed", () => {
  if (httpServer) {
    httpServer.close();
    httpServer = null;
  }

  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Reopen application on macOS
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
