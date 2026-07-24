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
     * Opens the native folder picker.
     * 
     * @returns {Promise<string|null>}
     */
    selectDownloadFolder() {
        
        return ipcRenderer.invoke(
            IPC.DIALOG_SELECT_FOLDER
        );
    },

    /**
     * Saves an attachment to disk.
     *
     * @param {string} filePath
     * @param {number[]} bytes
     * @returns {Promise<{success:boolean,path?:string,error?:string}>}
     */
    saveAttachment(filePath, bytes) {

        return ipcRenderer.invoke(
            IPC.SAVE_ATTACHMENT,
            filePath,
            bytes
        );

    },

    /**
     * Opens a file or its containing folder.
     *
     * @param {string} filePath
     * @param {boolean} openFolder
     * @returns {Promise<boolean>}
     */
    openFile(filePath, openFolder = false) {

        return ipcRenderer.invoke(
            IPC.OPEN_FILE,
            filePath,
            openFolder
        );

    },

    /**
     * Displays the native download completed dialog.
     *
     * Returns:
     * 0 = Open File
     * 1 = Open Folder
     * 2 = Close
     *
     * @returns {Promise<number>}
     */
    showDownloadCompleteDialog() {

        return ipcRenderer.invoke(
            IPC.DIALOG_DOWNLOAD_COMPLETE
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

    },

    /**
     * ========================================================
     * Settings API
     * ========================================================
     */

    getSettings() {

        return ipcRenderer.invoke(
            IPC.SETTINGS_GET
        );

    },

    setSetting(key, value) {

        return ipcRenderer.invoke(
            IPC.SETTINGS_SET,
            key,
            value
        );

    },

    resetSettings() {

        return ipcRenderer.invoke(
            IPC.SETTINGS_RESET
        );

    }

});