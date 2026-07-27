/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: serverManager.js
 * Description:
 * Resolves which DaMail backend Electron should use.
 * Development -> localhost
 * Production -> Render
 * ============================================================
 */

"use strict";

require("dotenv").config();

const http = require("http");

const LOCAL_URL =
    process.env.LOCAL_API_URL ||
    "http://localhost:3000";

const REMOTE_URL =
    process.env.REMOTE_API_URL ||
    "https://damail-1.onrender.com";

const HEALTH =
    "/api/auth/health";

let serverInfo = null;

function check(url, timeout = 3000) {

    return new Promise(resolve => {

        const request = http.get(

            `${url}${HEALTH}`,

            response => {

                response.destroy();

                resolve(

                    response.statusCode === 200

                );

            }

        );

        request.setTimeout(

            timeout,

            () => {

                request.destroy();

                resolve(false);

            }

        );

        request.on(

            "error",

            () => resolve(false)

        );

    });

}

async function start() {

    if (

        serverInfo

    ) {

        return serverInfo;

    }

    console.log("");

    console.log("========================================");

    console.log("[Electron] Resolving backend...");

    console.log("========================================");

    if (

        await check(LOCAL_URL)

    ) {

        console.log(

            "[Electron] Using Local Backend"

        );

        serverInfo = {

            url: LOCAL_URL,

            mode: "local"

        };

        return serverInfo;

    }

    if (

        await check(REMOTE_URL)

    ) {

        console.log(

            "[Electron] Using Render Backend"

        );

        serverInfo = {

            url: REMOTE_URL,

            mode: "remote"

        };

        return serverInfo;

    }

    throw new Error(

        "No DaMail backend is available."

    );

}

async function stop() {

    return;

}

function getStatus() {

    return serverInfo;

}

module.exports = {

    start,

    stop,

    getStatus

};