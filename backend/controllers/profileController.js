// ======================================================
// DaMail Profile Controller
// Version 5.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const bcrypt =

    require("bcryptjs");

const User =

    require("../models/User");

const Email =

    require("../models/Email");

const Notification =

    require("../models/Notification");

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
// GET PROFILE
// ======================================================

exports.getProfile = async (

    req,

    res

) => {

    try{

        const user =

            await User.findById(

                req.user._id

            ).select(

                "-password"

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        return success(

            res,

            "Profile retrieved successfully.",

            user

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to retrieve profile."

        );

    }

};

// ======================================================
// CONTROLLER CONTINUES BELOW
// ======================================================
// ======================================================
// UPDATE PROFILE
// ======================================================

exports.updateProfile = async (

    req,

    res

) => {

    try{

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        const editable = [

            "displayName",

            "username",

            "firstName",

            "lastName",

            "bio",

            "phone",

            "location",

            "website",

            "company",

            "jobTitle"

        ];

        editable.forEach(field => {

            if(

                req.body[field] !==

                undefined

            ){

                user[field] =

                    req.body[field];

            }

        });

        await user.save();

        return success(

            res,

            "Profile updated successfully.",

            user.toJSON()

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to update profile."

        );

    }

};

// ======================================================
// CHANGE PASSWORD
// ======================================================

exports.changePassword = async (

    req,

    res

) => {

    try{

        const {

            currentPassword,

            newPassword

        } = req.body;

        if(

            !currentPassword ||

            !newPassword

        ){

            return failure(

                res,

                new Error(

                    "Current password and new password are required."

                ),

                null,

                400

            );

        }

        if(

            newPassword.length < 8

        ){

            return failure(

                res,

                new Error(

                    "Password must be at least 8 characters long."

                ),

                null,

                400

            );

        }

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        const passwordMatch =

            await bcrypt.compare(

                currentPassword,

                user.password

            );

        if(

            !passwordMatch

        ){

            return failure(

                res,

                new Error(

                    "Current password is incorrect."

                ),

                null,

                401

            );

        }

        if(

            currentPassword ===

            newPassword

        ){

            return failure(

                res,

                new Error(

                    "New password must be different from the current password."

                ),

                null,

                400

            );

        }

        user.password =

            newPassword;

        await user.save();

        return success(

            res,

            "Password changed successfully."

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to change password."

        );

    }

};

// ======================================================
// CONTROLLER CONTINUES BELOW
// ======================================================
// ======================================================
// UPDATE AVATAR
// ======================================================

exports.updateAvatar = async (

    req,

    res

) => {

    try{

        const {

            avatarUrl

        } = req.body;

        if(

            !avatarUrl ||

            !avatarUrl.trim()

        ){

            return failure(

                res,

                new Error(

                    "Avatar URL is required."

                ),

                null,

                400

            );

        }

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        user.avatarUrl =

            avatarUrl.trim();

        await user.save();

        return success(

            res,

            "Profile picture updated successfully.",

            {

                avatarUrl:

                    user.avatarUrl

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to update profile picture."

        );

    }

};

// ======================================================
// UPDATE STORAGE
// ======================================================

exports.updateStorage = async (

    req,

    res

) => {

    try{

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        const storage =

            await Email.aggregate([

                {

                    $match:{

                        owner:

                            user._id

                    }

                },

                {

                    $group:{

                        _id:null,

                        total:{

                            $sum:"$size"

                        }

                    }

                }

            ]);

        user.storageUsed =

            storage.length

            ?

            storage[0].total

            :

            0;

        await user.save();

        return success(

            res,

            "Storage updated successfully.",

            {

                storageUsed:

                    user.storageUsed,

                storageLimit:

                    user.storageLimit,

                storageRemaining:

                    Math.max(

                        0,

                        user.storageLimit -

                        user.storageUsed

                    )

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to update storage."

        );

    }

};

// ======================================================
// ACCOUNT SUMMARY
// ======================================================

exports.getAccountSummary = async (

    req,

    res

) => {

    try{

        const owner =

            req.user._id;

        const [

            user,

            totalEmails,

            unreadEmails,

            sentEmails,

            draftEmails,

            spamEmails,

            archivedEmails,

            unreadNotifications

        ] = await Promise.all([

            User.findById(

                owner

            ).select(

                "-password"

            ),

            Email.countDocuments({

                owner,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                isRead:false,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:"sent",

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:"drafts",

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:"spam",

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:"archive",

                isDeleted:false

            }),

            Notification.countDocuments({

                user:owner,

                isRead:false

            })

        ]);

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        return success(

            res,

            "Account summary retrieved successfully.",

            {

                user,

                emailStatistics:{

                    total:

                        totalEmails,

                    unread:

                        unreadEmails,

                    sent:

                        sentEmails,

                    drafts:

                        draftEmails,

                    spam:

                        spamEmails,

                    archive:

                        archivedEmails

                },

                notifications:{

                    unread:

                        unreadNotifications

                },

                storage:{

                    used:

                        user.storageUsed,

                    limit:

                        user.storageLimit,

                    remaining:

                        Math.max(

                            0,

                            user.storageLimit -

                            user.storageUsed

                        )

                }

            }

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to retrieve account summary."

        );

    }

};

// ======================================================
// CONTROLLER CONTINUES BELOW
// ======================================================
// ======================================================
// DELETE ACCOUNT
// ======================================================

exports.deleteAccount = async (

    req,

    res

) => {

    try{

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        user.isActive = false;

        user.isDeleted = true;

        user.deletedAt =

            new Date();

        await user.save();

        return success(

            res,

            "Account deleted successfully."

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to delete account."

        );

    }

};

// ======================================================
// RESTORE ACCOUNT
// ======================================================

exports.restoreAccount = async (

    req,

    res

) => {

    try{

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                new Error(

                    "User not found."

                ),

                null,

                404

            );

        }

        user.isDeleted = false;

        user.isActive = true;

        user.deletedAt = null;

        await user.save();

        return success(

            res,

            "Account restored successfully."

        );

    }

    catch(error){

        return failure(

            res,

            error,

            "Failed to restore account."

        );

    }

};

// ======================================================
// COMPATIBILITY ALIASES
// ======================================================

// Older route compatibility

exports.getSummary =

    exports.getAccountSummary;

exports.summary =

    exports.getAccountSummary;

exports.removeAccount =

    exports.deleteAccount;

exports.deleteMyAccount =

    exports.deleteAccount;

// ======================================================
// VERSION INFORMATION
// ======================================================

exports.version = () => ({

    application:

        "DaMail",

    controller:

        "Profile Controller",

    version:

        "5.0",

    company:

        "cAlchemy NexTech"

});

// ======================================================
// EXPORTS
// ======================================================

module.exports = exports;

// ======================================================
// END OF FILE
// ======================================================