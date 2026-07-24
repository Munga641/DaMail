/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: downloadHistory.js
 * Description:
 * Stores downloaded attachment history.
 * ============================================================
 */

"use strict";

const fs = require("fs/promises");
const path = require("path");
const { app } = require("electron");

const HISTORY_FILE = path.join(

    app.getPath("userData"),

    "downloads.json"

);

async function loadHistory() {

    try {

        const data = await fs.readFile(

            HISTORY_FILE,

            "utf8"

        );

        return JSON.parse(data);

    }

    catch {

        return [];

    }

}

async function addDownload(download) {

    const history = await loadHistory();

    history.unshift({

        ...download,

        downloadedAt: new Date().toISOString()

    });

    await fs.writeFile(

        HISTORY_FILE,

        JSON.stringify(history, null, 4)

    );

}

module.exports = {

    loadHistory,

    addDownload

};