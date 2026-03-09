const { app, BrowserWindow } = require("electron");
const path = require("path");

const devServerUrl = process.env.VITE_DEV_SERVER_URL;
const openDevTools = process.env.ELECTRON_OPEN_DEVTOOLS === "1";

if (!app || !BrowserWindow) {
  console.error("[electron] Main process APIs are unavailable. Start using the Electron runtime.");
  process.exit(1);
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 760,
    backgroundColor: "#F5F7FA",
    title: "FarmIntel - Intelligent Farming Platform",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (isMainFrame) {
      console.error("[electron] did-fail-load", {
        errorCode,
        errorDescription,
        validatedURL
      });
    }
  });

  mainWindow.webContents.on("console-message", (event) => {
    const level = event?.level ?? "info";
    const message = event?.message ?? "";
    const lineNumber = event?.lineNumber ?? 0;
    const sourceId = event?.sourceId ?? "renderer";
    console.log(`[renderer:${level}] ${message} (${sourceId}:${lineNumber})`);
  });

  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    console.error("[electron] render-process-gone", details);
  });

  mainWindow.webContents.once("did-finish-load", () => {
    console.log("[electron] renderer loaded successfully.");
  });

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
    if (openDevTools || !app.isPackaged) {
      mainWindow.webContents.openDevTools({ mode: "detach" });
    }
  } else {
    const indexPath = path.join(__dirname, "dist", "index.html");
    console.log("[electron] loading", indexPath);
    mainWindow.loadFile(indexPath);
    if (openDevTools) {
      mainWindow.webContents.openDevTools({ mode: "detach" });
    }
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
