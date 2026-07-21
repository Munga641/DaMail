/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: preload.js
 * Description:
 * Secure bridge between the DaMail frontend
 * and Electron.
 * ============================================================
 */

"use strict";

const { contextBridge } = require("electron");

const dialogManager = require("./dialogManager");

contextBridge.exposeInMainWorld("DaMailDesktop", {

    /**
     * Returns true when running
     * inside the Electron desktop application.
     */
    isDesktop: true,

    /**
     * Opens the native file picker.
     */
    openFileDialog() {

        return dialogManager.openFileDialog();

    },

    /**
     * Opens the native save dialog.
     */
    saveFileDialog(defaultName) {

        return dialogManager.saveFileDialog(
            defaultName
        );

    }

});