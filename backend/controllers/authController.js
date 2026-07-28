// ======================================================
// DaMail Authentication Controller
// Version 4.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const Notification = require("../models/Notification");

// ======================================================
// HELPERS
// ======================================================

function success(

    res,

    message,

    data = {}

){

    return res.status(200).json({

        success: true,

        message,

        data

    });

}

function failure(

    res,

    status,

    message

){

    return res.status(status).json({

        success: false,

        message

    });

}

function generateToken(user){

    return jwt.sign(

        {

            userId: user._id,

            username: user.username,

            email: user.email,

            role: user.role

        },

        process.env.JWT_SECRET,

        {

            expiresIn:

                process.env.JWT_EXPIRES_IN ||

                "7d"

        }

    );

}

// ======================================================
// REGISTER
// ======================================================

exports.register = async (

    req,

    res

)=>{

    try{

        const{

            username,

            password,

            confirmPassword,

            displayName,

            securityQuestions

        } = req.body;

        //--------------------------------------------------
        // REQUIRED FIELDS
        //--------------------------------------------------

        if(

            !username ||

            !password ||

            !confirmPassword

        ){

            return failure(

                res,

                400,

                "Username and password are required."

            );

        }

        //--------------------------------------------------
        // USERNAME FORMAT
        //--------------------------------------------------

        const cleanUsername =

            username

            .trim()

            .toLowerCase();

        const usernameRegex =

            /^[a-z0-9._]+$/;

        if(

            !usernameRegex.test(

                cleanUsername

            )

        ){

            return failure(

                res,

                400,

                "Username may contain only lowercase letters, numbers, dots and underscores."

            );

        }

        //--------------------------------------------------
        // PASSWORD MATCH
        //--------------------------------------------------

        if(

            password !==

            confirmPassword

        ){

            return failure(

                res,

                400,

                "Passwords do not match."

            );

        }

        //--------------------------------------------------
        // PASSWORD LENGTH
        //--------------------------------------------------

        if(

            password.length < 8

        ){

            return failure(

                res,

                400,

                "Password must contain at least 8 characters."

            );

        }

        //--------------------------------------------------
        // USERNAME EXISTS
        //--------------------------------------------------

        const existingUser =

            await User.findOne({

                username:

                    cleanUsername

            });

        if(

            existingUser

        ){

            return failure(

                res,

                409,

                "Username already exists."

            );

        }

        //--------------------------------------------------
        // DaMail Address
        //--------------------------------------------------

        const email =

            `${cleanUsername}@${process.env.MAIL_DOMAIN}`
                    //--------------------------------------------------
        // CREATE USER
        //--------------------------------------------------

        const user = new User({

            username: cleanUsername,

            password,

            displayName:

                displayName ||

                cleanUsername,

            securityQuestions:

                securityQuestions || []

        });

        //--------------------------------------------------
        // SAVE USER
        //--------------------------------------------------

        await user.save();

        //--------------------------------------------------
        // CREATE WELCOME NOTIFICATION
        //--------------------------------------------------

        await Notification.create({

            user: user._id,

            title: "Welcome to DaMail",

            message:

                `Welcome ${user.displayName}! Your DaMail address is ${user.email}.`,

            type: "system",

            priority: "normal",

            icon: "mail"

        });

        //--------------------------------------------------
        // LOGIN TOKEN
        //--------------------------------------------------

        const token =

            generateToken(user);

        //--------------------------------------------------
        // RESPONSE
        //--------------------------------------------------

        return success(

            res,

            "Account created successfully.",

            {

                token,

                user: user.toJSON()

            }

        );

    }

    catch (error) {
        
        console.error("========== REGISTER ERROR ==========");
        console.error(error);
        console.error(error.stack);
        
        return res.status(500).json({
            success: false,
            error: error.message,
            stack: process.env.NODE_ENV === "development"
            ? error.stack
            : undefined
        });
    }

};

// ======================================================
// LOGIN
// ======================================================

exports.login = async (

    req,

    res

)=>{

    try{

        const{

            login,

            password

        } = req.body;

        //--------------------------------------------------
        // VALIDATION
        //--------------------------------------------------

        if(

            !login ||

            !password

        ){

            return failure(

                res,

                400,

                "Username and password are required."

            );

        }

        //--------------------------------------------------
        // NORMALIZE LOGIN
        //--------------------------------------------------

        const identifier =

            login

            .trim()

            .toLowerCase();

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const user =

            await User.findOne({

                $or:[

                    {

                        username:

                            identifier

                    },

                    {

                        email:

                            identifier

                    }

                ]

            });

        if (!user) {
            
            console.log("================================");
            console.log("LOGIN FAILED");
            console.log("Reason: User not found");
            console.log("Identifier:", identifier);
            console.log("================================");
            
            return failure(
                res,
                401,
                "Invalid username or password."
             );
            
        }
        
        console.log("================================");
        console.log("USER FOUND");
        console.log("Username:", user.username);
        console.log("Email:", user.email);
        console.log("================================");

        //--------------------------------------------------
        // ACCOUNT STATUS
        //--------------------------------------------------

        if(

            user.isDeleted

        ){

            return failure(

                res,

                403,

                "This account no longer exists."

            );

        }

        if(

            !user.isActive

        ){

            return failure(

                res,

                403,

                "This account has been disabled."

            );

        }

        //--------------------------------------------------
        // ACCOUNT LOCK
        //--------------------------------------------------

        if(

            user.isLocked()

        ){

            return failure(

                res,

                423,

                "Your account is temporarily locked. Please try again later."

            );

        }
        //--------------------------------------------------
        // VERIFY PASSWORD
        //--------------------------------------------------

        const validPassword =

            await user.comparePassword(

                password

            );

        if (!validPassword) {
            
            console.log("================================");
            console.log("LOGIN FAILED");
            console.log("Reason: Invalid password");
            console.log("User:", user.username);
            console.log("================================");
            
            await user.incrementLoginAttempts();

            return failure(
                res,
                401,
                "Invalid username or password."
             );
            
        }
        
        console.log("================================");
        console.log("PASSWORD VERIFIED");
        console.log("================================");
        
        //--------------------------------------------------
        // RESET LOGIN ATTEMPTS
        //--------------------------------------------------

        await user.resetLoginAttempts();

        //--------------------------------------------------
        // UPDATE ACTIVITY
        //--------------------------------------------------

        user.lastSeen = new Date();

        await user.save();

        //--------------------------------------------------
        // LOGIN NOTIFICATION
        //--------------------------------------------------

        await Notification.create({

            user:user._id,

            title:"Login Successful",

            message:

                "You have successfully signed in to your DaMail account.",

            type:"security",

            priority:"low",

            icon:"shield"

        });

        //--------------------------------------------------
        // JWT TOKEN
        //--------------------------------------------------

        const token =

            generateToken(user);

        //--------------------------------------------------
        // RESPONSE
        //--------------------------------------------------

        return success(

            res,

            "Login successful.",

            {

                token,

                user:user.toJSON()

            }

        );

    }

    catch(error){

        console.error(

            "Login Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to sign in."

        );

    }

};

// ======================================================
// GET CURRENT USER
// ======================================================

exports.getCurrentUser = async (

    req,

    res

)=>{

    try{

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user ||

            user.isDeleted

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        return success(

            res,

            "User loaded successfully.",

            {

                user:user.toJSON()

            }

        );

    }

    catch(error){

        console.error(

            "Current User Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to load user."

        );

    }

};

// ======================================================
// LOGOUT
// ======================================================

exports.logout = async (

    req,

    res

)=>{

    try{

        await Notification.create({

            user:req.user._id,

            title:"Logged Out",

            message:

                "You have successfully signed out of DaMail.",

            type:"security",

            priority:"low",

            icon:"logout"

        });

        return success(

            res,

            "Logout successful."

        );

    }

    catch(error){

        console.error(

            "Logout Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to logout."

        );

    }

};
// ======================================================
// UPDATE PROFILE
// ======================================================

exports.updateProfile = async (

    req,

    res

)=>{

    try{

        const{

            displayName,

            avatar

        } = req.body;

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const user = await User.findById(

            req.user._id

        );

        if(

            !user ||

            user.isDeleted

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        //--------------------------------------------------
        // UPDATE DISPLAY NAME
        //--------------------------------------------------

        if(

            typeof displayName === "string"

        ){

            user.displayName =

                displayName.trim();

        }

        //--------------------------------------------------
        // UPDATE AVATAR
        //--------------------------------------------------

        if(

            avatar !== undefined

        ){

            user.avatar = avatar;

        }

        //--------------------------------------------------
        // UPDATE ACTIVITY
        //--------------------------------------------------

        user.lastSeen = new Date();

        await user.save();

        //--------------------------------------------------
        // CREATE NOTIFICATION
        //--------------------------------------------------

        await Notification.create({

            user:user._id,

            title:"Profile Updated",

            message:

                "Your profile information has been updated successfully.",

            type:"system",

            priority:"low",

            icon:"user"

        });

        //--------------------------------------------------
        // RESPONSE
        //--------------------------------------------------

        return success(

            res,

            "Profile updated successfully.",

            {

                user:user.toJSON()

            }

        );

    }

    catch(error){

        console.error(

            "Update Profile Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to update profile."

        );

    }

};

// ======================================================
// ACCOUNT SUMMARY
// ======================================================

exports.accountSummary = async (

    req,

    res

)=>{

    try{

        const user = await User.findById(

            req.user._id

        );

        if(

            !user ||

            user.isDeleted

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        const unreadNotifications =

            await Notification.countDocuments({

                user:user._id,

                isRead:false

            });

        return success(

            res,

            "Account summary loaded.",

            {

                user:user.toJSON(),

                storage:user.storage,

                storagePercent:

                    user.storagePercent,

                remainingStorage:

                    user.remainingStorage,

                unreadNotifications,

                lastLogin:user.lastLogin,

                lastSeen:user.lastSeen,

                memberSince:user.createdAt

            }

        );

    }

    catch(error){

        console.error(

            "Account Summary Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to load account summary."

        );

    }

};

// ======================================================
// REFRESH PROFILE
// ======================================================

exports.refreshProfile = async (

    req,

    res

)=>{

    try{

        const user = await User.findById(

            req.user._id

        );

        if(

            !user ||

            user.isDeleted

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        user.lastSeen = new Date();

        await user.save();

        return success(

            res,

            "Profile refreshed.",

            {

                user:user.toJSON()

            }

        );

    }

    catch(error){

        console.error(

            "Refresh Profile Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to refresh profile."

        );

    }

};
// ======================================================
// FORGOT PASSWORD
// ======================================================

exports.forgotPassword = async (

    req,

    res

)=>{

    try{

        const{

            account

        } = req.body;

        //--------------------------------------------------
        // VALIDATION
        //--------------------------------------------------

        if(

            !account

        ){

            return failure(

                res,

                400,

                "Username or DaMail address is required."

            );

        }

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const identifier =

            account

            .trim()

            .toLowerCase();

        const user = await User.findOne({

            $or:[

                {

                    username:identifier

                },

                {

                    email:identifier

                }

            ]

        });

        if(

            !user ||

            user.isDeleted

        ){

            return failure(

                res,

                404,

                "Account not found."

            );

        }

        //--------------------------------------------------
        // GENERATE RECOVERY TOKEN
        //--------------------------------------------------

        const recoveryToken =

            crypto.randomBytes(

                32

            ).toString(

                "hex"

            );

        user.recoveryToken =

            recoveryToken;

        user.recoveryTokenExpires =

            new Date(

                Date.now() +

                15 *

                60 *

                1000

            );

        await user.save();

        //--------------------------------------------------
        // RESPONSE
        //--------------------------------------------------

        return success(

            res,

            "Security questions loaded.",

            {

                recoveryToken,

                securityQuestions:

                    user.securityQuestions.map(

                        item=>({

                            question:

                                item.question

                        })

                    )

            }

        );

    }

    catch(error){

        console.error(

            "Forgot Password Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to start password recovery."

        );

    }

};

// ======================================================
// VERIFY SECURITY QUESTIONS
// ======================================================

exports.verifySecurityQuestions = async (

    req,

    res

)=>{

    try{

        const{

            recoveryToken,

            answers

        } = req.body;

        //--------------------------------------------------
        // VALIDATION
        //--------------------------------------------------

        if(

            !recoveryToken ||

            !Array.isArray(

                answers

            )

        ){

            return failure(

                res,

                400,

                "Recovery token and answers are required."

            );

        }

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const user =

            await User.findOne({

                recoveryToken,

                recoveryTokenExpires:{

                    $gt:new Date()

                }

            });

        if(

            !user

        ){

            return failure(

                res,

                400,

                "Recovery session expired."

            );

        }

        //--------------------------------------------------
        // VERIFY HASHED ANSWERS
        //--------------------------------------------------

        if(

            answers.length !==

            user.securityQuestions.length

        ){

            return failure(

                res,

                401,

                "Security answers are incorrect."

            );

        }

        for(

            let i = 0;

            i < answers.length;

            i++

        ){

            const matches =

                await user.compareSecurityAnswer(

                    i,

                    answers[i]

                );

            if(

                !matches

            ){

                return failure(

                    res,

                    401,

                    "Security answers are incorrect."

                );

            }

        }

        //--------------------------------------------------
        // SUCCESS
        //--------------------------------------------------

        return success(

            res,

            "Security questions verified.",

            {

                recoveryToken

            }

        );

    }

    catch(error){

        console.error(

            "Security Question Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to verify security questions."

        );

    }

};
// ======================================================
// RESET PASSWORD
// ======================================================

exports.resetPassword = async (

    req,

    res

)=>{

    try{

        const{

            recoveryToken,

            password,

            confirmPassword

        } = req.body;

        //--------------------------------------------------
        // VALIDATION
        //--------------------------------------------------

        if(

            !recoveryToken ||

            !password ||

            !confirmPassword

        ){

            return failure(

                res,

                400,

                "Recovery token, password and confirmation are required."

            );

        }

        if(

            password !==

            confirmPassword

        ){

            return failure(

                res,

                400,

                "Passwords do not match."

            );

        }

        if(

            password.length < 8

        ){

            return failure(

                res,

                400,

                "Password must contain at least 8 characters."

            );

        }

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const user =

            await User.findOne({

                recoveryToken,

                recoveryTokenExpires:{

                    $gt:new Date()

                }

            });

        if(

            !user

        ){

            return failure(

                res,

                400,

                "Recovery session has expired."

            );

        }

        //--------------------------------------------------
        // SAVE NEW PASSWORD
        //--------------------------------------------------

        user.password = password;

        user.lastPasswordChange = new Date();

        user.loginAttempts = 0;

        user.lockUntil = null;

        user.recoveryToken = null;

        user.recoveryTokenExpires = null;

        user.resetPasswordToken = null;

        user.resetPasswordExpires = null;

        await user.save();

        //--------------------------------------------------
        // NOTIFICATION
        //--------------------------------------------------

        await Notification.create({

            user:user._id,

            title:"Password Reset",

            message:

                "Your DaMail password has been reset successfully.",

            type:"security",

            priority:"high",

            icon:"lock"

        });

        //--------------------------------------------------
        // RESPONSE
        //--------------------------------------------------

        return success(

            res,

            "Password reset successful."

        );

    }

    catch(error){

        console.error(

            "Reset Password Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to reset password."

        );

    }

};

// ======================================================
// CHANGE PASSWORD
// ======================================================

exports.changePassword = async (

    req,

    res

)=>{

    try{

        const{

            currentPassword,

            newPassword,

            confirmPassword

        } = req.body;

        //--------------------------------------------------
        // VALIDATION
        //--------------------------------------------------

        if(

            !currentPassword ||

            !newPassword ||

            !confirmPassword

        ){

            return failure(

                res,

                400,

                "All password fields are required."

            );

        }

        if(

            newPassword !==

            confirmPassword

        ){

            return failure(

                res,

                400,

                "Passwords do not match."

            );

        }

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const user =

            await User.findById(

                req.user._id

            );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        //--------------------------------------------------
        // VERIFY CURRENT PASSWORD
        //--------------------------------------------------

        const validPassword =

            await user.comparePassword(

                currentPassword

            );

        if(

            !validPassword

        ){

            return failure(

                res,

                401,

                "Current password is incorrect."

            );

        }

        //--------------------------------------------------
        // PREVENT REUSE
        //--------------------------------------------------

        const samePassword =

            await user.comparePassword(

                newPassword

            );

        if(

            samePassword

        ){

            return failure(

                res,

                400,

                "New password must be different from the current password."

            );

        }

        //--------------------------------------------------
        // SAVE PASSWORD
        //--------------------------------------------------

        user.password = newPassword;

        user.lastPasswordChange = new Date();

        await user.save();

        //--------------------------------------------------
        // NOTIFICATION
        //--------------------------------------------------

        await Notification.create({

            user:user._id,

            title:"Password Changed",

            message:

                "Your DaMail password has been changed successfully.",

            type:"security",

            priority:"high",

            icon:"shield"

        });

        //--------------------------------------------------
        // RESPONSE
        //--------------------------------------------------

        return success(

            res,

            "Password changed successfully."

        );

    }

    catch(error){

        console.error(

            "Change Password Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to change password."

        );

    }

};
// ======================================================
// GET ALL USERS (ADMIN)
// ======================================================

exports.getAllUsers = async (

    req,

    res

)=>{

    try{

        const users = await User.find({

            isDeleted:false

        })

        .sort({

            createdAt:-1

        });

        return success(

            res,

            "Users loaded successfully.",

            {

                total:users.length,

                users:users.map(

                    user=>user.toJSON()

                )

            }

        );

    }

    catch(error){

        console.error(

            "Get Users Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to load users."

        );

    }

};

// ======================================================
// GET USER BY ID (ADMIN)
// ======================================================

exports.getUserById = async (

    req,

    res

)=>{

    try{

        const user = await User.findById(

            req.params.id

        );

        if(

            !user ||

            user.isDeleted

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        return success(

            res,

            "User loaded successfully.",

            {

                user:user.toJSON()

            }

        );

    }

    catch(error){

        console.error(

            "Get User Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to load user."

        );

    }

};

// ======================================================
// ADMIN DASHBOARD SUMMARY
// ======================================================

exports.adminSummary = async (

    req,

    res

)=>{

    try{

        const totalUsers =

            await User.countDocuments({

                isDeleted:false

            });

        const activeUsers =

            await User.countDocuments({

                isDeleted:false,

                isActive:true

            });

        const inactiveUsers =

            await User.countDocuments({

                isDeleted:false,

                isActive:false

            });

        const administrators =

            await User.countDocuments({

                role:"Administrator",

                isDeleted:false

            });

        return success(

            res,

            "Administrator summary loaded.",

            {

                totalUsers,

                activeUsers,

                inactiveUsers,

                administrators

            }

        );

    }

    catch(error){

        console.error(

            "Admin Summary Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to load administrator summary."

        );

    }

};

// ======================================================
// VALIDATE TOKEN
// ======================================================

exports.validateToken = async (

    req,

    res

)=>{

    return success(

        res,

        "Authentication successful.",

        {

            authenticated:true,

            user:req.user.toJSON()

        }

    );

};
// ======================================================
// TOGGLE USER STATUS
// ======================================================

exports.toggleUserStatus = async (

    req,

    res

)=>{

    try{

        const user = await User.findById(

            req.params.id

        );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        //--------------------------------------------------
        // Prevent self deactivation
        //--------------------------------------------------

        if(

            String(user._id) ===

            String(req.user._id)

        ){

            return failure(

                res,

                400,

                "You cannot deactivate your own account."

            );

        }

        //--------------------------------------------------
        // Toggle status
        //--------------------------------------------------

        user.isActive =

            !user.isActive;

        await user.save();

        //--------------------------------------------------
        // Notification
        //--------------------------------------------------

        await Notification.create({

            user:user._id,

            title:

                user.isActive ?

                "Account Activated"

                :

                "Account Deactivated",

            message:

                user.isActive ?

                "Your DaMail account has been activated."

                :

                "Your DaMail account has been deactivated.",

            type:"system",

            priority:"high",

            icon:"shield"

        });

        return success(

            res,

            user.isActive ?

            "User activated."

            :

            "User deactivated."

        );

    }

    catch(error){

        console.error(

            "Toggle User Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to update account."

        );

    }

};

// ======================================================
// SOFT DELETE USER
// ======================================================

exports.deleteUser = async (

    req,

    res

)=>{

    try{

        const user =

            await User.findById(

                req.params.id

            );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        if(

            String(user._id) ===

            String(req.user._id)

        ){

            return failure(

                res,

                400,

                "You cannot delete your own account."

            );

        }

        user.isDeleted = true;

        user.isActive = false;

        await user.save();

        return success(

            res,

            "User deleted successfully."

        );

    }

    catch(error){

        console.error(

            "Delete User Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to delete user."

        );

    }

};

// ======================================================
// RESTORE USER
// ======================================================

exports.restoreUser = async (

    req,

    res

)=>{

    try{

        const user =

            await User.findById(

                req.params.id

            );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        user.isDeleted = false;

        user.isActive = true;

        await user.save();

        return success(

            res,

            "User restored successfully."

        );

    }

    catch(error){

        console.error(

            "Restore User Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to restore user."

        );

    }

};

// ======================================================
// CHANGE USER ROLE
// ======================================================

exports.changeUserRole = async (

    req,

    res

)=>{

    try{

        const{

            role

        } = req.body;

        if(

            ![

                "Administrator",

                "User"

            ].includes(

                role

            )

        ){

            return failure(

                res,

                400,

                "Invalid role."

            );

        }

        const user =

            await User.findById(

                req.params.id

            );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        user.role = role;

        await user.save();

        return success(

            res,

            "User role updated successfully.",

            {

                role:user.role

            }

        );

    }

    catch(error){

        console.error(

            "Role Update Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to update role."

        );

    }

};
// ======================================================
// SEARCH USERS (ADMIN)
// ======================================================

exports.searchUsers = async (

    req,

    res

)=>{

    try{

        const search =

            (req.query.search || "")

            .trim();

        const users = await User.find({

            isDeleted:false,

            $or:[

                {

                    username:{

                        $regex:search,

                        $options:"i"

                    }

                },

                {

                    displayName:{

                        $regex:search,

                        $options:"i"

                    }

                },

                {

                    email:{

                        $regex:search,

                        $options:"i"

                    }

                }

            ]

        })

        .sort({

            username:1

        });

        return success(

            res,

            "Search completed.",

            {

                total:users.length,

                users:users.map(

                    user=>user.toJSON()

                )

            }

        );

    }

    catch(error){

        console.error(

            "Search Users Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to search users."

        );

    }

};

// ======================================================
// UPDATE STORAGE
// ======================================================

exports.updateStorage = async (

    req,

    res

)=>{

    try{

        const{

            bytes

        } = req.body;

        if(

            typeof bytes !== "number"

        ){

            return failure(

                res,

                400,

                "Storage value is invalid."

            );

        }

        const user = await User.findById(

            req.user._id

        );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        await user.updateStorage(

            bytes

        );

        return success(

            res,

            "Storage updated.",

            {

                storage:user.storage,

                storagePercent:

                    user.storagePercent,

                remainingStorage:

                    user.remainingStorage

            }

        );

    }

    catch(error){

        console.error(

            "Storage Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to update storage."

        );

    }

};

// ======================================================
// USER STATISTICS
// ======================================================

exports.userStatistics = async (

    req,

    res

)=>{

    try{

        const user = await User.findById(

            req.user._id

        );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        return success(

            res,

            "Statistics loaded.",

            {

                username:user.username,

                email:user.email,

                storage:user.storage,

                storagePercent:

                    user.storagePercent,

                remainingStorage:

                    user.remainingStorage,

                accountType:user.role,

                memberSince:

                    user.createdAt,

                lastLogin:

                    user.lastLogin,

                lastSeen:

                    user.lastSeen

            }

        );

    }

    catch(error){

        console.error(

            "Statistics Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to load statistics."

        );

    }

};

// ======================================================
// DELETE MY ACCOUNT
// ======================================================

exports.deleteMyAccount = async (

    req,

    res

)=>{

    try{

        const user = await User.findById(

            req.user._id

        );

        if(

            !user

        ){

            return failure(

                res,

                404,

                "User not found."

            );

        }

        user.isDeleted = true;

        user.isActive = false;

        await user.save();

        return success(

            res,

            "Your DaMail account has been deleted."

        );

    }

    catch(error){

        console.error(

            "Delete Account Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to delete account."

        );

    }

};
// ======================================================
// HEALTH CHECK
// ======================================================

exports.health = async (

    req,

    res

)=>{

    try{

        return success(

            res,

            "Authentication service is running.",

            {

                service:"auth",

                status:"online",

                timestamp:new Date()

            }

        );

    }

    catch(error){

        console.error(

            "Health Error:",

            error

        );

        return failure(

            res,

            500,

            "Authentication service unavailable."

        );

    }

};

// ======================================================
// CHECK USERNAME AVAILABILITY
// ======================================================

exports.checkUsername = async (

    req,

    res

)=>{

    try{

        const{

            username

        } = req.params;

        if(

            !username

        ){

            return failure(

                res,

                400,

                "Username is required."

            );

        }

        const exists =

            await User.findOne({

                username:

                    username

                    .trim()

                    .toLowerCase()

            });

        return success(

            res,

            "Username check completed.",

            {

                available:

                    !exists

            }

        );

    }

    catch(error){

        console.error(

            "Username Check Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to check username."

        );

    }

};

// ======================================================
// CHECK DaMail ADDRESS
// ======================================================

exports.checkEmail = async (

    req,

    res

)=>{

    try{

        const{

            username

        } = req.params;

        if(

            !username

        ){

            return failure(

                res,

                400,

                "Username is required."

            );

        }

        const email =

            `${username.toLowerCase()}@${process.env.MAIL_DOMAIN}`

        const exists =

            await User.findOne({

                email

            });

        return success(

            res,

            "DaMail address checked.",

            {

                email,

                available:

                    !exists

            }

        );

    }

    catch(error){

        console.error(

            "Email Check Error:",

            error

        );

        return failure(

            res,

            500,

            "Unable to check DaMail address."

        );

    }

};

// ======================================================
// END OF CONTROLLER
// ======================================================
//
// DaMail Authentication Controller
//
// Features
// --------
// ✓ Register
// ✓ Login
// ✓ Logout
// ✓ Current User
// ✓ Update Profile
// ✓ Refresh Profile
// ✓ Forgot Password
// ✓ Verify Security Questions
// ✓ Reset Password
// ✓ Change Password
// ✓ Account Summary
// ✓ User Statistics
// ✓ Search Users
// ✓ Update Storage
// ✓ Validate Token
// ✓ Admin Summary
// ✓ Get Users
// ✓ Get User
// ✓ Toggle User
// ✓ Delete User
// ✓ Restore User
// ✓ Change Role
// ✓ Delete Own Account
// ✓ Username Availability
// ✓ DaMail Address Availability
// ✓ Health Check
//
// A product of
// cAlchemy NexTech
//
// Rooted in Africa.
// Building for the World.
//
// ======================================================