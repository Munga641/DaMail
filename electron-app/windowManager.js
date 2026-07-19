/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: windowManager.js
 * Description:
 * Creates and manages the DaMail desktop window.
 * ============================================================
 */

"use strict";

const path = require("path");
const { BrowserWindow } = require("electron");

let mainWindow = null;

/**
 * Creates the main DaMail window.
 *
 * @param {string} url
 * @returns {BrowserWindow}
 */
async function createMainWindow(url) {

    if (mainWindow && !mainWindow.isDestroyed()) {

        mainWindow.focus();

        return mainWindow;

    }

    mainWindow = new BrowserWindow({

        title: "DaMail",

        icon: path.join(
            __dirname,
            "assets",
            "icon.png"
        ),

        width: 1440,
        height: 900,

        minWidth: 1200,
        minHeight: 700,

        center: true,

        show: false,

        autoHideMenuBar: true,

        backgroundColor: "#1f2937",

        webPreferences: {

            preload: path.join(
                __dirname,
                "preload.js"
            ),

            contextIsolation: true,

            nodeIntegration: false,

            sandbox: true

        }

    });

    mainWindow.once("ready-to-show", () => {

        mainWindow.show();

        mainWindow.focus();

    });

    mainWindow.on("closed", () => {

        mainWindow = null;

    });

    console.log(`[Electron] Loading ${url}`);

    await mainWindow.loadURL(url);

    return mainWindow;

}

/**
 * Returns the current main window.
 */
function getMainWindow() {

    return mainWindow;

}

/**
 * Returns whether a DaMail window currently exists.
 */
function hasOpenWindows() {

    return (
        mainWindow !== null &&
        !mainWindow.isDestroyed()
    );

}

module.exports = {

    createMainWindow,
    getMainWindow,
    hasOpenWindows

};