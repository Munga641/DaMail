/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: windowManager.js
 * Description:
 * Creates and manages DaMail desktop windows.
 * ============================================================
 */

"use strict";

const path = require("path");
const { BrowserWindow } = require("electron");

let mainWindow = null;

/**
 * Common BrowserWindow configuration.
 *
 * @returns {Object}
 */
function getWindowOptions() {

    return {

        title: "DaMail",

        width: 1440,
        height: 900,

        minWidth: 1200,
        minHeight: 700,

        center: true,

        show: false,

        autoHideMenuBar: false,

        backgroundColor: "#1f2937",

        icon: path.join(
            __dirname,
            "assets",
            "icon.png"
        ),

        webPreferences: {

            preload: path.join(
                __dirname,
                "preload.js"
            ),

            contextIsolation: true,

            nodeIntegration: false,

            sandbox: false

        }

    };

}

/**
 * Creates a BrowserWindow.
 *
 * @param {string} url
 * @returns {Promise<BrowserWindow>}
 */
async function createWindow(url) {

    const window = new BrowserWindow(
        getWindowOptions()
    );

    /**
     * Logs preload failures.
     */
    window.webContents.on(
        "preload-error",
        (event, preloadPath, error) => {

            console.error("========================================");
            console.error("[Electron] PRELOAD ERROR");
            console.error("Path:", preloadPath);
            console.error(error);
            console.error("========================================");

        }
    );

    /**
     * Logs renderer crashes.
     */
    window.webContents.on(
        "render-process-gone",
        (event, details) => {

            console.error("========================================");
            console.error("[Electron] Renderer Process Crashed");
            console.error(details);
            console.error("========================================");

        }
    );

    /**
     * Window ready.
     */
    window.once("ready-to-show", () => {

        window.show();

        window.focus();

    });

    /**
     * Window closed.
     */
    window.on("closed", () => {

        if (window === mainWindow) {

            mainWindow = null;

        }

    });

    console.log(`[Electron] Loading ${url}`);

    await window.loadURL(url);

    return window;

}

/**
 * Creates the main application window.
 *
 * @param {string} url
 * @returns {Promise<BrowserWindow>}
 */
async function createMainWindow(url) {

    if (

        mainWindow &&
        !mainWindow.isDestroyed()

    ) {

        if (mainWindow.isMinimized()) {

            mainWindow.restore();

        }

        mainWindow.show();

        mainWindow.focus();

        return mainWindow;

    }

    mainWindow = await createWindow(url);

    return mainWindow;

}

/**
 * Creates an additional DaMail window.
 *
 * @param {string} url
 * @returns {Promise<BrowserWindow>}
 */
async function createAdditionalWindow(url) {

    return createWindow(url);

}

/**
 * Returns the main window.
 *
 * @returns {BrowserWindow|null}
 */
function getMainWindow() {

    return mainWindow;

}

/**
 * Returns true if any application window exists.
 *
 * @returns {boolean}
 */
function hasOpenWindows() {

    return BrowserWindow.getAllWindows().length > 0;

}

module.exports = {

    createMainWindow,
    createAdditionalWindow,
    getMainWindow,
    hasOpenWindows

};