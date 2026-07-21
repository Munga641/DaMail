/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: dialogManager.js
 * Description:
 * Manages native Electron file dialogs.
 * ============================================================
 */

"use strict";

const { dialog, BrowserWindow } = require("electron");

/**
 * Opens the native Open File dialog.
 *
 * @returns {Promise<string[]|null>}
 */
async function openFileDialog() {

    const window = BrowserWindow.getFocusedWindow();

    const result = await dialog.showOpenDialog(window, {

        title: "Select Attachment",

        properties: [
            "openFile"
        ]

    });

    if (result.canceled) {

        return null;

    }

    return result.filePaths;

}

/**
 * Opens the native Save dialog.
 *
 * @param {string} defaultName
 * @returns {Promise<string|null>}
 */
async function saveFileDialog(defaultName = "download") {

    const window = BrowserWindow.getFocusedWindow();

    const result = await dialog.showSaveDialog(window, {

        title: "Save Attachment",

        defaultPath: defaultName

    });

    if (result.canceled) {

        return null;

    }

    return result.filePath;

}

module.exports = {

    openFileDialog,
    saveFileDialog

};