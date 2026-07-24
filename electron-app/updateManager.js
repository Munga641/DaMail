/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: updateManager.js
 * Description:
 * Manages automatic updates for DaMail Desktop.
 * ============================================================
 */

"use strict";

const { autoUpdater } = require("electron-updater");

let initialized = false;

/**
 * Initializes the updater.
 */
function initialize() {

    if (initialized) {

        return;

    }

    initialized = true;

    autoUpdater.autoDownload = false;

    autoUpdater.autoInstallOnAppQuit = true;

    console.log("[Updater] Initialized.");

    autoUpdater.on(
        "checking-for-update",
        () => {

            console.log(
                "[Updater] Checking for updates..."
            );

        }
    );

    autoUpdater.on(
        "update-available",
        info => {

            console.log(
                "[Updater] Update available:",
                info.version
            );

        }
    );

    autoUpdater.on(
        "update-not-available",
        () => {

            console.log(
                "[Updater] DaMail is up to date."
            );

        }
    );

    autoUpdater.on(
        "download-progress",
        progress => {

            console.log(

                `[Updater] ${progress.percent.toFixed(1)}% downloaded`

            );

        }
    );

    autoUpdater.on(
        "update-downloaded",
        info => {

            console.log(

                "[Updater] Update downloaded:",

                info.version

            );

        }
    );

    autoUpdater.on(
        "error",
        error => {

            console.error(

                "[Updater] Error:",

                error.message

            );

        }
    );

}

/**
 * Checks for updates.
 *
 * @returns {Promise<void>}
 */
async function checkForUpdates() {

    console.log(

        "[Updater] Checking for updates..."

    );

    await autoUpdater.checkForUpdates();

}

/**
 * Returns the updater instance.
 *
 * @returns {AutoUpdater}
 */
function getUpdater() {

    return autoUpdater;

}

/**
 * Checks for updates manually.
 */
async function checkNow() {

    try {

        await autoUpdater.checkForUpdates();

    }

    catch (error) {

        console.error(

            "[Updater]",

            error.message

        );

    }

}
module.exports = {

    initialize,

    checkForUpdates,

    getUpdater

};