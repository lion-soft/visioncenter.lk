
const { app, BrowserWindow, shell } = require("electron");
const express = require("express");
const path = require("path");

const server = express();

const PORT = 3175;

// Serve existing website files
server.use(express.static(__dirname));

let mainWindow;
let httpServer;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    icon: path.join(__dirname, "build", "icon.ico"),
    minWidth: 1000,
    minHeight: 650,
    title: "Vision Center | Lion Soft",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      shell.openExternal(url);
    }

    return { action: "deny" };
  });

  mainWindow.loadURL(`http://127.0.0.1:${PORT}/admin/management.html`);
}

app.whenReady().then(() => {
  httpServer = server.listen(PORT, "127.0.0.1", () => {
    createWindow();
  });
});

app.on("window-all-closed", () => {
  if (httpServer) {
    httpServer.close();
  }

  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
