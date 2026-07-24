/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: downloadManager.js
 * Description:
 * Native download utilities.
 * ============================================================
 */

"use strict";

const { dialog } = require("electron");

/**
 * Opens the native Save As dialog.
 *
 * @param {BrowserWindow} window
 * @param {String} defaultName
 * @returns {Promise<Object>}
 */
async function chooseSaveLocation(window, defaultName) {

    const result = await dialog.showSaveDialog(window, {

        title: "Save Attachment",

        defaultPath: defaultName,

        buttonLabel: "Save"

    });

    return result;

}

module.exports = {

    chooseSaveLocation

};