// ======================================================
// DaMail Notification Routes
// Version 5.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const express =

    require("express");

const router =

    express.Router();

const {

    auth

} = require(

    "../middleware/auth"

);

const notificationController =

    require(

        "../controllers/notificationController"

    );

// ======================================================
// API INFORMATION
// ======================================================

router.get(

    "/",

    (

        req,

        res

    ) => {

        return res.status(200).json({

            success:true,

            module:"DaMail Notification API",

            version:"5.0",

            company:

                "cAlchemy NexTech"

        });

    }

);

// ======================================================
// NOTIFICATIONS
// ======================================================

//------------------------------------------------------
// Get All Notifications
//------------------------------------------------------

router.get(

    "/all",

    auth,

    notificationController.getNotifications

);

//------------------------------------------------------
// Get Unread Notifications
//------------------------------------------------------

router.get(

    "/unread",

    auth,

    notificationController.getUnreadNotifications

);

//------------------------------------------------------
// Notification Count
//------------------------------------------------------

router.get(

    "/count",

    auth,

    notificationController.getNotificationCount

);

//------------------------------------------------------
// Create Notification
//------------------------------------------------------

router.post(

    "/",

    auth,

    notificationController.createNotification

);

//------------------------------------------------------
// Mark All As Read
//------------------------------------------------------

router.patch(

    "/read-all",

    auth,

    notificationController.markAllAsRead

);
//------------------------------------------------------
// Mark Notification As Read
//------------------------------------------------------

router.patch(

    "/:id/read",

    auth,

    notificationController.markAsRead

);

//------------------------------------------------------
// Mark Notification As Unread
//------------------------------------------------------

router.patch(

    "/:id/unread",

    auth,

    notificationController.markAsUnread

);

//------------------------------------------------------
// Mark All Notifications As Read
//------------------------------------------------------

router.patch(

    "/read-all",

    auth,

    notificationController.markAllAsRead

);

// ======================================================
// DELETE
// ======================================================

//------------------------------------------------------
// Clear All Notifications
//------------------------------------------------------

router.delete(

    "/clear",

    auth,

    notificationController.clearNotifications

);

//------------------------------------------------------
// Delete Notification
//------------------------------------------------------

router.delete(

    "/:id",

    auth,

    notificationController.deleteNotification

);

// ======================================================
// FILTERS
// ======================================================

//------------------------------------------------------
// System Notifications
//------------------------------------------------------

router.get(

    "/system",

    auth,

    notificationController.getSystemNotifications

);

//------------------------------------------------------
// Security Notifications
//------------------------------------------------------

router.get(

    "/security",

    auth,

    notificationController.getSecurityNotifications

);

//------------------------------------------------------
// Email Notifications
//------------------------------------------------------

router.get(

    "/email",

    auth,

    notificationController.getEmailNotifications

);

// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;

// ======================================================
// END OF FILE
// ======================================================
