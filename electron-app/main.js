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

const { app, ipcMain } = require("electron");

const serverManager = require("./serverManager");
const windowManager = require("./windowManager");
const menuManager = require("./menuManager");
const dialogManager = require("./dialogManager");
const notificationManager = require("./notificationManager");
const IPC = require("./ipcChannels");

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
        IPC.NOTIFICATION_SHOW,
        async (_, options) => {

            return notificationManager.showNotification(
                options
            );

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

        const server = await serverManager.start();

        console.log(
            `[Electron] Backend running at ${server.url}`
        );

        registerIPCHandlers();
        
        console.log("[Electron] Creating application menu...");
        
        menuManager.createApplicationMenu(server.url);
        
        console.log("[Electron] Application menu created.");
        
        console.log("[Electron] Creating main window...");
        
        await windowManager.createMainWindow(server.url);
        
        console.log("[Electron] DaMail Desktop is ready.");
        
        await notificationManager.showNotification({
            
            title: "DaMail Desktop",
            
            body: "DaMail has started successfully."
        
        });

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