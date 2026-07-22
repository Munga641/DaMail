/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: menuManager.js
 * Description:
 * Creates and manages the native Electron application menu.
 * ============================================================
 */

"use strict";

const {
    Menu,
    app,
    shell,
    dialog
} = require("electron");

const windowManager = require("./windowManager");

/**
 * Creates the DaMail application menu.
 *
 * @param {string} serverUrl
 */
function createApplicationMenu(serverUrl) {

    const template = [

        {
            label: "File",

            submenu: [

                {
                    label: "New Window",

                    accelerator: "Ctrl+N",

                    click: async () => {

                        await windowManager.createAdditionalWindow(
                            serverUrl
                        );

                    }

                },

                { type: "separator" },

                {
                    label: "Exit",

                    accelerator: "Alt+F4",

                    click: () => {

                        app.quit();

                    }

                }

            ]

        },

        {
            label: "Edit",

            submenu: [

                { role: "undo" },
                { role: "redo" },

                { type: "separator" },

                { role: "cut" },
                { role: "copy" },
                { role: "paste" },

                { type: "separator" },

                { role: "selectAll" }

            ]

        },

        {
            label: "View",

            submenu: [

                { role: "reload" },
                { role: "forceReload" },

                { type: "separator" },

                { role: "resetZoom" },
                { role: "zoomIn" },
                { role: "zoomOut" },

                { type: "separator" },

                { role: "togglefullscreen" },

                { role: "toggleDevTools" }

            ]

        },

        {
            label: "Window",

            submenu: [

                { role: "minimize" },

                { role: "close" }

            ]

        },

        {
            label: "Help",

            submenu: [

                {
                    label: "DaMail Website",

                    click: async () => {

                        await shell.openExternal(
                            "https://damail.co.ke"
                        );

                    }

                },

                {
                    label: "About DaMail",

                    click: async () => {

                        await dialog.showMessageBox({

                            type: "info",

                            title: "About DaMail",

                            message: "DaMail Desktop",

                            detail:
`Version: 1.0

Author:
cAlchemy NexTech

DaMail
An Independent Email Platform

Rooted in Africa.
Building for the World.`,

                            buttons: ["OK"]

                        });

                    }

                }

            ]

        }

    ];

    const menu = Menu.buildFromTemplate(template);

    Menu.setApplicationMenu(menu);

}

module.exports = {

    createApplicationMenu

};