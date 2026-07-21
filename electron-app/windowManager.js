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

            sandbox: true

        }

    };

}

/**
 * Creates a DaMail window.
 *
 * @param {string} url
 * @returns {Promise<BrowserWindow>}
 */
async function createWindow(url) {

    const window = new BrowserWindow(
        getWindowOptions()
    );

    window.once("ready-to-show", () => {

        window.show();

        window.focus();

    });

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
 * Returns true if a window exists.
 *
 * @returns {boolean}
 */
function hasOpenWindows() {

    return (
        BrowserWindow.getAllWindows().length > 0
    );

}

module.exports = {

    createMainWindow,
    createAdditionalWindow,
    getMainWindow,
    hasOpenWindows

};