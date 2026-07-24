/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: main.js
 * Description:
 * Electron application entry point.
 * Coordinates the Electron lifecycle, starts the
 * DaMail backend, creates the main application window,
 * and performs graceful shutdown.
 * ============================================================
 */

"use strict";

const { app, ipcMain, shell } = require("electron");

const serverManager = require("./serverManager");
const windowManager = require("./windowManager");
const menuManager = require("./menuManager");
const trayManager = require("./trayManager");
const dialogManager = require("./dialogManager");
const notificationManager = require("./notificationManager");
const startupManager = require("./startupManager");
const updateManager = require("./updateManager");
const settingsManager = require("./settingsManager");
const downloadHistory = require("./downloadHistory");
const IPC = require("./ipcChannels");

const fs = require("fs/promises");
const path = require("path");

/**
 * Registers all IPC handlers.
 */
function registerIPCHandlers() {
    
    ipcMain.handle(
        IPC.DIALOG_OPEN_FILE,
        
        async () => {
            
            return dialogManager.openFileDialog();
        
        }
    
    );

    ipcMain.handle(
        IPC.DIALOG_SAVE_FILE,
        async (_, defaultName) => {

            return dialogManager.saveFileDialog(
                defaultName
            );

        }
    );

    ipcMain.handle(
        IPC.DIALOG_SELECT_FOLDER,
        async () => {

            return dialogManager.selectDownloadFolder();

        }
    );

    ipcMain.handle(
        IPC.DIALOG_DOWNLOAD_COMPLETE,
        async () => {

            return dialogManager.showDownloadCompleteDialog();

        }
    );

    ipcMain.handle(

        IPC.SAVE_ATTACHMENT,

        async (

            _,

            filePath,

            bytes

        ) => {

            try {

                await fs.writeFile(

                    filePath,

                    Buffer.from(bytes)

                );

                await downloadHistory.addDownload({

                    filename: path.basename(filePath),

                    path: filePath

                });

                const shown = notificationManager.showNotification({

                    type: "downloads",

                    title: "Download Complete",

                    body: "Attachment saved successfully."

                });

                console.log(
                    "[Electron] Notification shown:",
                    shown
                );

                return {

                    success: true,

                    path: filePath

                };

            }

            catch (error) {

                console.error(error);

                return {

                    success: false,

                    error: error.message

                };

            }

        }

    );

    ipcMain.handle(

        IPC.OPEN_FILE,

        async (

            _,

            filePath,

            openFolder = false

        ) => {

            try {

                if (openFolder) {

                    shell.showItemInFolder(filePath);

                    return true;

                }

                const result = await shell.openPath(
                    filePath
                );

                return result === "";

            }

            catch (error) {

                console.error(
                    "[Electron] Failed to open file:",
                    error
                );

                return false;

            }

        }

    );

    ipcMain.handle(
        IPC.NOTIFICATION_SHOW,
        async (_, options) => {

            return notificationManager.showNotification(
                options
            );

        }
    );

    /**
     * ========================================================
     * Settings IPC
     * ========================================================
     */

    ipcMain.handle(
        IPC.SETTINGS_GET,
        async () => {

            return settingsManager.getSettings();

        }
    );

    ipcMain.handle(
        IPC.SETTINGS_SET,
        async (_, key, value) => {

            await settingsManager.set(
                key,
                value
            );

            return true;

        }
    );

    ipcMain.handle(
        IPC.SETTINGS_RESET,
        async () => {

            await settingsManager.reset();

            return settingsManager.getSettings();

        }
    );

    console.log("[Electron] IPC handlers registered.");

}

/**
 * Starts the complete DaMail desktop application.
 */
async function startApplication() {

    try {

        console.log("========================================");
        console.log("      DaMail Desktop Starting...");
        console.log("========================================");

        console.log("[Electron] Waiting for backend...");

        app.setName("DaMail");

        const server = await serverManager.start();
        
        await settingsManager.initialize();
        
        console.log("[Electron] Settings loaded.");

        const settings = settingsManager.getSettings();
        
        startupManager.setStartup(     
            
            settings.general.startOnBoot
        
        );
        
        console.log(
            
            "[Electron] Startup settings applied."
        
        );

        updateManager.initialize();
        
        console.log(
            "[Electron] Update manager initialized."
        
        );
        
        console.log(
            `[Electron] Backend running at ${server.url}`
        );

        registerIPCHandlers();
        
        console.log("[Electron] Creating application menu...");
        
        menuManager.createApplicationMenu(server.url);
        
        console.log("[Electron] Application menu created.");
        
        console.log("[Electron] Creating main window...");
        
        const mainWindow = await windowManager.createMainWindow(
            server.url
        );

        mainWindow.on("close", event => {
            
            if (!app.isQuiting) {
                
                event.preventDefault();
                
                mainWindow.hide();
                
                return;
            
            }
        
        });
        
        trayManager.create(mainWindow);
        
        console.log("[Electron] System tray initialized.");
        
        console.log("[Electron] DaMail Desktop is ready.");
 
    } catch (error) {

        console.error("========================================");
        console.error("[Electron] Startup Failed");
        console.error("========================================");
        console.error(error);

        app.quit();

    }

}

/**
 * Electron has finished initialization.
 */
app.whenReady().then(startApplication);

/**
 * macOS behavior:
 * Recreate the window when the dock icon is clicked
 * and no windows are open.
 */
app.on("activate", async () => {

    if (!windowManager.hasOpenWindows()) {

        const server = serverManager.getStatus();

        if (server) {

            await windowManager.createMainWindow(server.url);

        }

    }

});

/**
 * Close DaMail when every window is closed.
 */
app.on("window-all-closed", async () => {

    console.log("[Electron] All windows closed.");

    if (process.platform !== "darwin") {

        console.log("[Electron] Stopping backend...");

        await serverManager.stop();

        app.quit();

    }

});

/**
 * Final cleanup before Electron exits.
 */
app.on("before-quit", async () => {

    console.log("[Electron] Cleaning up...");

    await serverManager.stop();

});

/**
 * Prevent unexpected crashes from silently closing
 * the desktop application.
 */
process.on("uncaughtException", (error) => {

    console.error("[Electron] Uncaught Exception");

    console.error(error);

});

process.on("unhandledRejection", (reason) => {

    console.error("[Electron] Unhandled Promise Rejection");

    console.error(reason);

});