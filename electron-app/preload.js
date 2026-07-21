/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: preload.js
 * Description:
 * Secure IPC bridge between the DaMail frontend
 * and the Electron main process.
 * ============================================================
 */

"use strict";

const { contextBridge, ipcRenderer } = require("electron");

const IPC = require("./ipcChannels");

contextBridge.exposeInMainWorld("DaMailDesktop", {

    /**
     * Indicates whether DaMail is running
     * inside the Electron desktop application.
     */
    isDesktop: true,

    /**
     * Opens the native Open File dialog.
     *
     * @returns {Promise<string[]|null>}
     */
    openFileDialog() {

        return ipcRenderer.invoke(
            IPC.DIALOG_OPEN_FILE
        );

    },

    /**
     * Opens the native Save File dialog.
     *
     * @param {string} defaultName
     * @returns {Promise<string|null>}
     */
    saveFileDialog(defaultName) {

        return ipcRenderer.invoke(
            IPC.DIALOG_SAVE_FILE,
            defaultName
        );

    },

    /**
     * Displays a native desktop notification.
     *
     * @param {Object} options
     * @returns {Promise<boolean>}
     */
    showNotification(options) {

        return ipcRenderer.invoke(
            IPC.NOTIFICATION_SHOW,
            options
        );

    }

});