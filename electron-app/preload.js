/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: preload.js
 * Description:
 * Secure bridge between the Electron main process and
 * the DaMail renderer process.
 * ============================================================
 */

"use strict";

const { contextBridge } = require("electron");

/**
 * Expose a secure DaMail API to the renderer.
 *
 * Additional Electron features will be added here
 * as the desktop application evolves.
 */
contextBridge.exposeInMainWorld("DaMail", {

    /**
     * Returns information about the desktop application.
     */
    getVersion() {

        return "1.0.0";

    },

    /**
     * Indicates whether DaMail is running inside Electron.
     */
    isElectron() {

        return true;

    }

});