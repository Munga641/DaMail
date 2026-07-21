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
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.body
 */
function showNotification(options = {}) {

    if (!isSupported()) {

        console.warn(
            "[Notification] Native notifications are not supported."
        );

        return false;

    }

    const notification = new Notification({

        title: options.title || "DaMail",

        body: options.body || "",

        icon: path.join(
            __dirname,
            "assets",
            "icon.png"
        ),

        silent: false

    });

    notification.show();

    console.log(
        `[Notification] ${options.title || "DaMail"}`
    );

    return true;

}

module.exports = {

    isSupported,
    showNotification

};