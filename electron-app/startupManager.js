/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: startupManager.js
 * Description:
 * Manages startup behavior when the operating
 * system launches.
 * ============================================================
 */

"use strict";

const { app } = require("electron");

/**
 * Enables or disables launching DaMail
 * when the user signs into Windows.
 *
 * @param {boolean} enabled
 */
function setStartup(enabled) {

    app.setLoginItemSettings({

        openAtLogin: enabled

    });

    console.log(

        `[Startup] Launch at login: ${enabled}`

    );

}

/**
 * Returns current startup status.
 *
 * @returns {boolean}
 */
function isEnabled() {

    return app.getLoginItemSettings().openAtLogin;

}

module.exports = {

    setStartup,

    isEnabled

};