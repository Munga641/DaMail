// ======================================================
// DaMail Notification Service
// Version 1.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const mongoose = require("mongoose");

const Notification = require("../models/Notification");

// ======================================================
// CREATE NOTIFICATION
// ======================================================

async function create({

    user,

    sender = null,

    email = null,

    title = "",

    message,

    type = "system",

    priority = "normal",

    icon = "bell",

    color = "primary",

    link = null,

    action = null,

    metadata = {},

    expiresAt = null

}){

    if(

        !mongoose.Types.ObjectId.isValid(

            user

        )

    ){

        throw new Error(

            "Invalid user ID."

        );

    }

    if(

        !message ||

        !message.trim()

    ){

        throw new Error(

            "Notification message is required."

        );

    }

    const notification =

        new Notification({

            user,

            sender,

            email,

            title,

            message:

                message.trim(),

            type,

            priority,

            icon,

            color,

            link,

            action,

            metadata,

            expiresAt

        });

    await notification.save();

    return notification;

}

// ======================================================
// GET USER NOTIFICATIONS
// ======================================================

async function getUserNotifications(

    userId,

    limit = 100

){

    if(

        !mongoose.Types.ObjectId.isValid(

            userId

        )

    ){

        throw new Error(

            "Invalid user ID."

        );

    }

    return Notification.find({

        user:userId

    })

    .sort({

        createdAt:-1

    })

    .limit(limit);

}

// ======================================================
// GET UNREAD COUNT
// ======================================================

async function getUnreadCount(

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            userId

        )

    ){

        throw new Error(

            "Invalid user ID."

        );

    }

    return Notification.countDocuments({

        user:userId,

        isRead:false

    });

}
// ======================================================
// MARK AS READ
// ======================================================

async function markAsRead(

    notificationId,

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            notificationId

        )

    ){

        throw new Error(

            "Invalid notification ID."

        );

    }

    const notification =

        await Notification.findOne({

            _id:

                notificationId,

            user:

                userId

        });

    if(

        !notification

    ){

        throw new Error(

            "Notification not found."

        );

    }

    notification.isRead = true;

    notification.readAt =

        new Date();

    await notification.save();

    return notification;

}

// ======================================================
// MARK AS UNREAD
// ======================================================

async function markAsUnread(

    notificationId,

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            notificationId

        )

    ){

        throw new Error(

            "Invalid notification ID."

        );

    }

    const notification =

        await Notification.findOne({

            _id:

                notificationId,

            user:

                userId

        });

    if(

        !notification

    ){

        throw new Error(

            "Notification not found."

        );

    }

    notification.isRead = false;

    notification.readAt =

        null;

    await notification.save();

    return notification;

}

// ======================================================
// MARK ALL AS READ
// ======================================================

async function markAllAsRead(

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            userId

        )

    ){

        throw new Error(

            "Invalid user ID."

        );

    }

    const result =

        await Notification.updateMany(

            {

                user:userId,

                isRead:false

            },

            {

                $set:{

                    isRead:true,

                    readAt:

                        new Date()

                }

            }

        );

    return result;

}

// ======================================================
// DELETE NOTIFICATION
// ======================================================

async function deleteNotification(

    notificationId,

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            notificationId

        )

    ){

        throw new Error(

            "Invalid notification ID."

        );

    }

    const notification =

        await Notification.findOneAndDelete({

            _id:

                notificationId,

            user:

                userId

        });

    if(

        !notification

    ){

        throw new Error(

            "Notification not found."

        );

    }

    return notification;

}
// ======================================================
// CLEAR USER NOTIFICATIONS
// ======================================================

async function clearNotifications(

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            userId

        )

    ){

        throw new Error(

            "Invalid user ID."

        );

    }

    const result =

        await Notification.deleteMany({

            user:userId

        });

    return result;

}

// ======================================================
// DELETE EXPIRED NOTIFICATIONS
// ======================================================

async function deleteExpiredNotifications(){

    const result =

        await Notification.deleteMany({

            expiresAt:{

                $ne:null,

                $lte:new Date()

            }

        });

    return result;

}

// ======================================================
// GET NOTIFICATION
// ======================================================

async function getNotification(

    notificationId,

    userId

){

    if(

        !mongoose.Types.ObjectId.isValid(

            notificationId

        )

    ){

        throw new Error(

            "Invalid notification ID."

        );

    }

    const notification =

        await Notification.findOne({

            _id:

                notificationId,

            user:

                userId

        });

    if(

        !notification

    ){

        throw new Error(

            "Notification not found."

        );

    }

    return notification;

}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    create,

    getUserNotifications,

    getUnreadCount,

    getNotification,

    markAsRead,

    markAsUnread,

    markAllAsRead,

    deleteNotification,

    clearNotifications,

    deleteExpiredNotifications

};