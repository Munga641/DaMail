/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: trayManager.js
 * Description:
 * Manages the DaMail system tray.
 * ============================================================
 */

"use strict";

const path = require("path");
const { Tray, Menu, app } = require("electron");

let tray = null;

/**
 * Restores the main window.
 *
 * @param {BrowserWindow} window
 */
function restoreWindow(window) {

    if (!window || window.isDestroyed()) {

        return;

    }

    if (window.isMinimized()) {

        window.restore();

    }

    window.show();

    window.focus();

}

/**
 * Creates the system tray.
 *
 * @param {BrowserWindow} window
 * @returns {Tray}
 */
function create(window) {

    if (tray) {

        return tray;

    }

    tray = new Tray(

        path.join(
            __dirname,
            "assets",
            "icon.png"
        )

    );

    tray.setToolTip("DaMail");

    tray.setContextMenu(

        Menu.buildFromTemplate([

            {

                label: "Open DaMail",

                click() {

                    restoreWindow(window);

                }

            },

            {

                type: "separator"

            },

            {

                label: "Quit",

                click() {

                    app.isQuiting = true;

                    app.quit();

                }

            }

        ])

    );

    /**
     * Single-click the tray icon.
     */
    tray.on("click", () => {

        restoreWindow(window);

    });

    /**
     * Double-click the tray icon.
     */
    tray.on("double-click", () => {

        restoreWindow(window);

    });

    return tray;

}

module.exports = {

    create

};