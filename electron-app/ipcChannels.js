/**
 * ============================================================
 * DaMail
 * Author: cAlchemy NexTech
 * File: ipcChannels.js
 * Description:
 * Defines every IPC channel used by DaMail Desktop.
 * ============================================================
 */

"use strict";

module.exports = {

    // ===========================
    // Dialogs
    // ===========================

    DIALOG_OPEN_FILE: "dialog:open-file",

    DIALOG_SAVE_FILE: "dialog:save-file",

    DIALOG_SELECT_FOLDER: "dialog:select-folder",

    DIALOG_DOWNLOAD_COMPLETE: "dialog:download-complete",

    // ===========================
    // Attachments
    // ===========================

    SAVE_ATTACHMENT: "attachment:save",

    OPEN_FILE: "file:open",

    // ===========================
    // Notifications
    // ===========================

    NOTIFICATION_SHOW: "notification:show",

    // ===========================
    // Settings
    // ===========================

    SETTINGS_GET: "settings:get",

    SETTINGS_SET: "settings:set",

    SETTINGS_RESET: "settings:reset"

};