/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: dialogManager.js
 * Description:
 * Manages native Electron dialogs.
 * ============================================================
 */

"use strict";

const { dialog, BrowserWindow } = require("electron");
const path = require("path");
const settingsManager = require("./settingsManager");
/**
 * Returns the currently focused window.
 *
 * @returns {BrowserWindow|null}
 */
function getWindow() {

    return BrowserWindow.getFocusedWindow();

}

/**
 * Opens the native Open File dialog.
 *
 * @returns {Promise<string[]|null>}
 */
async function openFileDialog() {

    const result = await dialog.showOpenDialog(

        getWindow(),

        {

            title: "Select Attachment",

            properties: [

                "openFile"

            ]

        }

    );

    if (result.canceled) {

        return null;

    }

    return result.filePaths;

}

/**
 * Opens the native Save File dialog.
 *
 * @param {string} defaultName
 * @returns {Promise<string|null>}
 */
async function saveFileDialog(defaultName = "download") {

    const settings = settingsManager.getSettings();

    let defaultPath = defaultName;

    if (

        settings.downloads &&
        !settings.downloads.askEveryTime &&
        settings.downloads.defaultFolder

    ) {

        defaultPath = path.join(

            settings.downloads.defaultFolder,

            defaultName

        );

    }

    const result = await dialog.showSaveDialog(

        getWindow(),

        {

            title: "Save Attachment",

            defaultPath

        }

    );

    if (result.canceled) {

        return null;

    }

    return result.filePath;

}

/**
 * Opens the native folder picker.
 *
 * @returns {Promise<string|null>}
 */
async function selectDownloadFolder() {

    const result = await dialog.showOpenDialog(

        getWindow(),

        {

            title: "Choose Download Folder",

            properties: [

                "openDirectory"

            ]

        }

    );

    if (result.canceled) {

        return null;

    }

    return result.filePaths[0];

}

/**
 * Displays the download completed dialog.
 *
 * Returns:
 * 0 = Open File
 * 1 = Open Folder
 * 2 = Close
 *
 * @returns {Promise<number>}
 */
async function showDownloadCompleteDialog() {

    console.log("[Dialog] showDownloadCompleteDialog called");

    const result = await dialog.showMessageBox(

        getWindow(),

        {

            type: "info",

            title: "DaMail",

            message: "Attachment downloaded successfully.",

            detail:

                "What would you like to do?",

            buttons: [

                "Open File",

                "Open Folder",

                "Close"

            ],

            defaultId: 0,

            cancelId: 2,

            noLink: true

        }

    );

    return result.response;

}

module.exports = {

    openFileDialog,

    saveFileDialog,

    selectDownloadFolder,

    showDownloadCompleteDialog

};