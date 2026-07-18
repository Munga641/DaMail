// ======================================================
// DaMail Notification Controller
// Version 5.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const notificationService =

    require(

        "../services/notificationService"

    );

// ======================================================
// SUCCESS RESPONSE
// ======================================================

function success(

    res,

    message,

    data = null,

    status = 200

){

    return res.status(status).json({

        success:true,

        message,

        data

    });

}

// ======================================================
// ERROR RESPONSE
// ======================================================

function failure(

    res,

    error,

    fallback = "Internal Server Error.",

    status = 500

){

    console.error(

        error.message ||

        error

    );

    return res.status(status).json({

        success:false,

        message:

            error.message ||

            fallback

    });

}

// ======================================================
// GET ALL NOTIFICATIONS
// ======================================================

exports.getNotifications = async (

    req,

    res

) => {

    try{

        const limit =

            Number(

                req.query.limit

            ) || 100;

        const notifications =

            await notificationService.getUserNotifications(

                req.user._id,

                limit

            );

        return success(

            res,

            "Notifications retrieved successfully.",

            {

                count:

                    notifications.length,

                notifications

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to retrieve notifications."

        );

    }

};

// ======================================================
// GET UNREAD NOTIFICATIONS
// ======================================================

exports.getUnreadNotifications = async (

    req,

    res

) => {

    try{

        const limit =

            Number(

                req.query.limit

            ) || 100;

        const notifications =

            await notificationService.getUserNotifications(

                req.user._id,

                limit

            );

        const unread =

            notifications.filter(

                notification =>

                    !notification.isRead

            );

        return success(

            res,

            "Unread notifications retrieved successfully.",

            {

                count:

                    unread.length,

                notifications:

                    unread

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to retrieve unread notifications."

        );

    }

};

// ======================================================
// GET UNREAD COUNT
// ======================================================

exports.getNotificationCount = async (

    req,

    res

) => {

    try{

        const unread =

            await notificationService.getUnreadCount(

                req.user._id

            );

        return success(

            res,

            "Notification count retrieved successfully.",

            {

                unread

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to retrieve notification count."

        );

    }

};

// ======================================================
// GET SINGLE NOTIFICATION
// ======================================================

exports.getNotification = async (

    req,

    res

) => {

    try{

        const notification =

            await notificationService.getNotification(

                req.params.id,

                req.user._id

            );

        return success(

            res,

            "Notification retrieved successfully.",

            notification

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Notification not found.",

            404

        );

    }

};

// ======================================================
// CONTROLLER CONTINUES BELOW
// ======================================================
// ======================================================
// CREATE NOTIFICATION
// ======================================================

exports.createNotification = async (

    req,

    res

) => {

    try{

        const notification =

            await notificationService.create({

                user:

                    req.user._id,

                sender:

                    req.body.sender ||

                    null,

                email:

                    req.body.email ||

                    null,

                title:

                    req.body.title ||

                    "",

                message:

                    req.body.message,

                type:

                    req.body.type ||

                    "system",

                priority:

                    req.body.priority ||

                    "normal",

                icon:

                    req.body.icon ||

                    "bell",

                color:

                    req.body.color ||

                    "primary",

                link:

                    req.body.link ||

                    null,

                action:

                    req.body.action ||

                    null,

                metadata:

                    req.body.metadata ||

                    {},

                expiresAt:

                    req.body.expiresAt ||

                    null

            });

        return success(

            res,

            "Notification created successfully.",

            notification,

            201

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to create notification.",

            400

        );

    }

};

// ======================================================
// MARK AS READ
// ======================================================

exports.markAsRead = async (

    req,

    res

) => {

    try{

        const notification =

            await notificationService.markAsRead(

                req.params.id,

                req.user._id

            );

        return success(

            res,

            "Notification marked as read.",

            notification

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Notification not found.",

            404

        );

    }

};

// ======================================================
// MARK AS UNREAD
// ======================================================

exports.markAsUnread = async (

    req,

    res

) => {

    try{

        const notification =

            await notificationService.markAsUnread(

                req.params.id,

                req.user._id

            );

        return success(

            res,

            "Notification marked as unread.",

            notification

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Notification not found.",

            404

        );

    }

};

// ======================================================
// MARK ALL AS READ
// ======================================================

exports.markAllAsRead = async (

    req,

    res

) => {

    try{

        const result =

            await notificationService.markAllAsRead(

                req.user._id

            );

        return success(

            res,

            "All notifications marked as read.",

            result

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to update notifications."

        );

    }

};

// ======================================================
// CONTROLLER CONTINUES BELOW
// ======================================================
// ======================================================
// DELETE NOTIFICATION
// ======================================================

exports.deleteNotification = async (

    req,

    res

) => {

    try{

        await notificationService.deleteNotification(

            req.params.id,

            req.user._id

        );

        return success(

            res,

            "Notification deleted successfully."

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Notification not found.",

            404

        );

    }

};

// ======================================================
// CLEAR ALL NOTIFICATIONS
// ======================================================

exports.clearNotifications = async (

    req,

    res

) => {

    try{

        const result =

            await notificationService.clearNotifications(

                req.user._id

            );

        return success(

            res,

            "Notifications cleared successfully.",

            {

                deleted:

                    result.deletedCount

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to clear notifications."

        );

    }

};

// ======================================================
// SYSTEM NOTIFICATIONS
// ======================================================

exports.getSystemNotifications = async (

    req,

    res

) => {

    try{

        const notifications =

            await notificationService.getUserNotifications(

                req.user._id

            );

        const systemNotifications =

            notifications.filter(

                notification =>

                    notification.type ===

                    "system"

            );

        return success(

            res,

            "System notifications retrieved successfully.",

            {

                count:

                    systemNotifications.length,

                notifications:

                    systemNotifications

            }

        );

    }

    catch(error){

        return failure(

            res,

            error

        );

    }

};

// ======================================================
// SECURITY NOTIFICATIONS
// ======================================================

exports.getSecurityNotifications = async (

    req,

    res

) => {

    try{

        const notifications =

            await notificationService.getUserNotifications(

                req.user._id

            );

        const securityNotifications =

            notifications.filter(

                notification =>

                    notification.type ===

                    "security"

            );

        return success(

            res,

            "Security notifications retrieved successfully.",

            {

                count:

                    securityNotifications.length,

                notifications:

                    securityNotifications

            }

        );

    }

    catch(error){

        return failure(

            res,

            error

        );

    }

};

// ======================================================
// EMAIL NOTIFICATIONS
// ======================================================

exports.getEmailNotifications = async (

    req,

    res

) => {

    try{

        const notifications =

            await notificationService.getUserNotifications(

                req.user._id

            );

        const emailNotifications =

            notifications.filter(

                notification =>

                    notification.type ===

                    "email"

            );

        return success(

            res,

            "Email notifications retrieved successfully.",

            {

                count:

                    emailNotifications.length,

                notifications:

                    emailNotifications

            }

        );

    }

    catch(error){

        return failure(

            res,

            error

        );

    }

};

// ======================================================
// DELETE EXPIRED NOTIFICATIONS
// ======================================================

exports.deleteExpiredNotifications = async (

    req,

    res

) => {

    try{

        const result =

            await notificationService.deleteExpiredNotifications();

        return success(

            res,

            "Expired notifications deleted successfully.",

            {

                deleted:

                    result.deletedCount

            }

        );

    }

    catch(error){

        return failure(

            res,

            error

        );

    }

};

// ======================================================
// COMPATIBILITY ALIASES
// ======================================================

// Legacy compatibility

exports.getUnreadCount =

    exports.getNotificationCount;

// ======================================================
// EXPORTS
// ======================================================

module.exports = exports;

// ======================================================
// END OF FILE
// ======================================================