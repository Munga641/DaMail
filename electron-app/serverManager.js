/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: serverManager.js
 * Description:
 * Starts, monitors, and stops the DaMail Express server.
 * ============================================================
 */

"use strict";

require("dotenv").config();

const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const HOST = process.env.HOST || "localhost";
const PORT = Number(process.env.PORT) || 3000;
const HEALTH_ENDPOINT = "/api/auth/health";

let serverProcess = null;
let serverInfo = null;

/**
 * Wait until the backend is ready.
 *
 * @param {number} timeout
 * @returns {Promise<void>}
 */
function waitForServer(timeout = 30000) {

    return new Promise((resolve, reject) => {

        const started = Date.now();

        function checkHealth() {

            const request = http.get(
                `http://${HOST}:${PORT}${HEALTH_ENDPOINT}`,
                (response) => {

                    response.destroy();

                    resolve();

                }
            );

            request.on("error", () => {

                if (Date.now() - started >= timeout) {

                    return reject(
                        new Error(
                            `Timed out waiting for backend at http://${HOST}:${PORT}`
                        )
                    );

                }

                setTimeout(checkHealth, 500);

            });

        }

        checkHealth();

    });

}

/**
 * Starts the DaMail backend.
 *
 * @returns {Promise<object>}
 */
async function start() {

    if (serverInfo) {

        return serverInfo;

    }

    console.log("[Electron] Launching DaMail backend...");

    const backendEntry = path.join(
        __dirname,
        "..",
        "backend",
        "server.js"
    );

    serverProcess = spawn(
        process.execPath,
        [backendEntry],
        {
            env: process.env,
            stdio: "inherit"
        }
    );

    console.log("[Electron] Backend process started.");

    serverProcess.once("error", (error) => {

        console.error("[Electron] Failed to start backend:");

        console.error(error);

    });

    await waitForServer();

    serverInfo = {

        host: HOST,
        port: PORT,
        url: `http://${HOST}:${PORT}`,
        process: serverProcess,
        startedAt: new Date()

    };

    serverProcess.once("exit", (code) => {

        console.log(`[Electron] Backend exited (${code}).`);

        serverProcess = null;
        serverInfo = null;

    });

    return serverInfo;

}

/**
 * Stops the backend.
 *
 * @returns {Promise<void>}
 */
async function stop() {

    if (!serverProcess) {

        return;

    }

    return new Promise((resolve) => {

        serverProcess.once("exit", () => {

            console.log("[Electron] Backend stopped.");

            serverProcess = null;
            serverInfo = null;

            resolve();

        });

        serverProcess.kill();

    });

}

/**
 * Returns the current backend status.
 *
 * @returns {object|null}
 */
function getStatus() {

    return serverInfo;

}

module.exports = {

    start,
    stop,
    getStatus

};