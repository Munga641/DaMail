/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: settingsManager.js
 * Description:
 * Manages all DaMail desktop settings.
 * Creates, loads, saves and resets user settings.
 * ============================================================
 */

"use strict";

const fs = require("fs/promises");
const path = require("path");
const { app } = require("electron");

/**
 * Default application settings.
 */
const DEFAULT_SETTINGS = Object.freeze({

    general: {

        startOnBoot: false,

        minimizeToTray: true

    },

    appearance: {

        theme: "system"

    },

    downloads: {

        askEveryTime: true,

        defaultFolder: ""

    },

    notifications: {

        email: true,

        downloads: true,

        updates: true,

        sync: false

    },

    updates: {

        channel: "stable",

        autoCheck: true

    }

});

let settings = {};

let settingsFile = "";

/**
 * Deep merge objects.
 *
 * Preserves existing settings while adding
 * any new default settings introduced later.
 *
 * @param {Object} defaults
 * @param {Object} current
 * @returns {Object}
 */
function merge(defaults, current = {}) {

    const merged = {};

    for (const key of Object.keys(defaults)) {

        if (

            typeof defaults[key] === "object" &&

            defaults[key] !== null &&

            !Array.isArray(defaults[key])

        ) {

            merged[key] = merge(

                defaults[key],

                current[key]

            );

        }

        else {

            merged[key] =

                current[key] !== undefined

                    ? current[key]

                    : defaults[key];

        }

    }

    return merged;

}

/**
 * Creates the settings file
 * if it does not already exist.
 */
async function initialize() {

    const directory = app.getPath(
        "userData"
    );

    console.log("[Settings] UserData:", directory);

    settingsFile = path.join(
        directory,
        "settings.json"
    );

    console.log("[Settings] File:", settingsFile);

    try {

        await fs.access(

            settingsFile

        );

    }

    catch {

        settings = merge(

            DEFAULT_SETTINGS

        );

        await save();

    }

    await load();

}

/**
 * Loads settings from disk.
 */
async function load() {

    try {

        const file = await fs.readFile(

            settingsFile,

            "utf8"

        );

        settings = merge(

            DEFAULT_SETTINGS,

            JSON.parse(file)

        );

    }

    catch {

        settings = merge(

            DEFAULT_SETTINGS

        );

        await save();

    }

}

/**
 * Saves settings.
 */
async function save() {

    console.log("[Settings] Saving:", settingsFile);

    await fs.writeFile(
        settingsFile,
        JSON.stringify(
            settings,
            null,
            4
        ),
        "utf8"
    );

    console.log("[Settings] Saved successfully.");

}

/**
 * Returns all settings.
 *
 * @returns {Object}
 */
function getSettings() {

    return settings;

}

/**
 * Returns a single settings section.
 *
 * @param {string} key
 * @returns {*}
 */
function get(key) {

    return settings[key];

}

/**
 * Updates a settings section.
 *
 * @param {string} key
 * @param {*} value
 */
async function set(key, value) {

    settings[key] = value;

    await save();

}

/**
 * Restores default settings.
 */
async function reset() {

    settings = merge(

        DEFAULT_SETTINGS

    );

    await save();

}

module.exports = {

    initialize,

    load,

    save,

    reset,

    get,

    getSettings

};