/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: notificationManager.js
 * Description:
 * Creates and manages native desktop notifications.
 * ============================================================
 */

"use strict";

const path = require("path");
const { Notification } = require("electron");
const settingsManager = require("./settingsManager");

/**
 * Determines whether native notifications
 * are supported by the current operating system.
 *
 * @returns {boolean}
 */
function isSupported() {

    return Notification.isSupported();

}

/**
 * Displays a native desktop notification.
 *
 * Notification Types:
 * - email
 * - downloads
 * - updates
 * - sync
 *
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.body
 * @param {string} options.type
 *
 * @returns {boolean}
 */
function showNotification(options = {}) {

    //----------------------------------------------------------
    // Load Settings
    //----------------------------------------------------------

    const settings = settingsManager.getSettings();

    if (!settings || !settings.notifications) {

        return false;

    }

    //----------------------------------------------------------
    // Check Notification Support
    //----------------------------------------------------------

    if (!isSupported()) {

        console.warn(
            "[Notification] Native notifications are not supported."
        );

        return false;

    }

    //----------------------------------------------------------
    // Determine Notification Type
    //----------------------------------------------------------

    const type = options.type || "email";

    if (settings.notifications[type] === false) {

        console.log(
            `[Notification] ${type} notifications are disabled.`
        );

        return false;

    }

    //----------------------------------------------------------
    // Create Notification
    //----------------------------------------------------------

    const notification = new Notification({

        title: options.title || "DaMail",

        body: options.body || "",

        icon: path.join(

            __dirname,

            "assets",

            "icon.png"

        ),

        silent: !settings.notifications.sound

    });

    //----------------------------------------------------------
    // Notification Events
    //----------------------------------------------------------

    notification.on("show", () => {

        console.log(

            `[Notification] ${type} shown.`

        );

    });

    notification.on("click", () => {

        console.log(

            `[Notification] ${type} clicked.`

        );

    });

    notification.on("close", () => {

        console.log(

            `[Notification] ${type} closed.`

        );

    });

    notification.on("failed", error => {

        console.error(

            "[Notification] Failed:",

            error

        );

    });

    //----------------------------------------------------------
    // Show Notification
    //----------------------------------------------------------

    notification.show();

    console.log(

        `[Notification] ${type}: ${options.title || "DaMail"}`

    );

    return true;

}

module.exports = {

    isSupported,

    showNotification

};