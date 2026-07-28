/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: updateManager.js
 * Description:
 * Production Update Manager for DaMail Desktop
 * ============================================================
 */

"use strict";

const { app, dialog } = require("electron");
const { autoUpdater } = require("electron-updater");

let initialized = false;

/**
 * ============================================================
 * Initialize Auto Updater
 * ============================================================
 */
function initialize() {

    if (initialized) {

        return;

    }

    initialized = true;

    //----------------------------------------------------------
    // Disable updater during development
    //----------------------------------------------------------

    if (!app.isPackaged) {

        console.log("");

        console.log("========================================");

        console.log("[Updater] Development mode");

        console.log("[Updater] Automatic updates disabled.");

        console.log("========================================");

        return;

    }

    //----------------------------------------------------------
    // Configuration
    //----------------------------------------------------------

    autoUpdater.autoDownload = false;

    autoUpdater.autoInstallOnAppQuit = true;

    console.log("");

    console.log("========================================");

    console.log("[Updater] Initialized.");

    console.log("========================================");

    //----------------------------------------------------------
    // Events
    //----------------------------------------------------------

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

        async info => {

            console.log(

                `[Updater] Version ${info.version} available.`

            );

            const result = await dialog.showMessageBox({

                type: "info",

                buttons: [

                    "Download",

                    "Later"

                ],

                defaultId: 0,

                cancelId: 1,

                title: "DaMail Update",

                message:

                    `DaMail ${info.version} is available.`,

                detail:

                    "Would you like to download it now?"

            });

            if (

                result.response === 0

            ) {

                console.log(

                    "[Updater] Download started."

                );

                autoUpdater.downloadUpdate();

            }

            else {

                console.log(

                    "[Updater] User postponed update."

                );

            }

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

        async info => {

            console.log(

                `[Updater] Version ${info.version} downloaded.`

            );

            const result = await dialog.showMessageBox({

                type: "question",

                buttons: [

                    "Restart Now",

                    "Later"

                ],

                defaultId: 0,

                cancelId: 1,

                title: "Install Update",

                message:

                    "The update has finished downloading.",

                detail:

                    "Restart DaMail now to install it?"

            });

            if (

                result.response === 0

            ) {

                console.log(

                    "[Updater] Installing update..."

                );

                autoUpdater.quitAndInstall();

            }

            else {

                console.log(

                    "[Updater] Update will install when DaMail closes."

                );

            }

        }

    );

    autoUpdater.on(

        "update-not-available",

        () => {

            console.log(

                "[Updater] DaMail is already up to date."

            );

        }

    );

    autoUpdater.on(

        "error",

        error => {

            console.error("");

            console.error(

                "========================================"

            );

            console.error(

                "[Updater] ERROR"

            );

            console.error(

                "========================================"

            );

            console.error(

                error.message

            );

            console.error(

                "========================================"

            );

        }

    );

    //----------------------------------------------------------
    // Check after startup
    //----------------------------------------------------------

    setTimeout(

        () => {

            checkNow();

        },

        10000

    );

}

/**
 * ============================================================
 * Manual Update Check
 * ============================================================
 */

async function checkNow() {

    if (

        !app.isPackaged

    ) {

        return;

    }

    try {

        console.log(

            "[Updater] Manual update check..."

        );

        await autoUpdater.checkForUpdatesAndNotify();

    }

    catch (error) {

        console.error(

            "[Updater]",

            error.message

        );

    }

}

/**
 * ============================================================
 * Standard Update Check
 * ============================================================
 */

async function checkForUpdates() {

    await checkNow();

}

/**
 * ============================================================
 * Updater Instance
 * ============================================================
 */

function getUpdater() {

    return autoUpdater;

}

/**
 * ============================================================
 * Exports
 * ============================================================
 */

module.exports = {

    initialize,

    checkForUpdates,

    checkNow,

    getUpdater

};