// ======================================================
// DaMail Authentication Routes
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

const authController =

    require(

        "../controllers/authController"

    );

const {

    auth,

    adminOnly

} = require(

    "../middleware/auth"

);

// ======================================================
// PUBLIC ROUTES
// ======================================================

//------------------------------------------------------
// Register
//------------------------------------------------------

router.post(

    "/register",

    authController.register

);

//------------------------------------------------------
// Login
//------------------------------------------------------

router.post(

    "/login",

    authController.login

);

//------------------------------------------------------
// Logout
//------------------------------------------------------

router.post(

    "/logout",

    auth,

    authController.logout

);

// ======================================================
// PASSWORD RECOVERY
// ======================================================

//------------------------------------------------------
// Forgot Password
//------------------------------------------------------

router.post(

    "/forgot-password",

    authController.forgotPassword

);

//------------------------------------------------------
// Verify Security Questions
//------------------------------------------------------

router.post(

    "/verify-security",

    authController.verifySecurityQuestions

);

//------------------------------------------------------
// Reset Password
//------------------------------------------------------

router.post(

    "/reset-password",

    authController.resetPassword

);

// ======================================================
// AUTHENTICATED ROUTES
// ======================================================

//------------------------------------------------------
// Current User
//------------------------------------------------------

router.get(

    "/me",

    auth,

    authController.getCurrentUser

);

//------------------------------------------------------
// Validate Token
//------------------------------------------------------

router.get(

    "/validate",

    auth,

    authController.validateToken

);

//------------------------------------------------------
// Account Summary
//------------------------------------------------------

router.get(

    "/summary",

    auth,

    authController.accountSummary

);
//------------------------------------------------------
// User Statistics
//------------------------------------------------------

router.get(

    "/statistics",

    auth,

    authController.userStatistics

);

//------------------------------------------------------
// Refresh Profile
//------------------------------------------------------

router.get(

    "/refresh",

    auth,

    authController.refreshProfile

);

//------------------------------------------------------
// Update Profile
//------------------------------------------------------

router.put(

    "/profile",

    auth,

    authController.updateProfile

);

//------------------------------------------------------
// Change Password
//------------------------------------------------------

router.put(

    "/change-password",

    auth,

    authController.changePassword

);

//------------------------------------------------------
// Update Storage
//------------------------------------------------------

router.patch(

    "/storage",

    auth,

    authController.updateStorage

);

//------------------------------------------------------
// Delete Own Account
//------------------------------------------------------

router.delete(

    "/account",

    auth,

    authController.deleteMyAccount

);

// ======================================================
// ADMINISTRATOR ROUTES
// ======================================================

//------------------------------------------------------
// Dashboard Summary
//------------------------------------------------------

router.get(

    "/admin/summary",

    auth,

    adminOnly,

    authController.adminSummary

);

//------------------------------------------------------
// Get All Users
//------------------------------------------------------

router.get(

    "/admin/users",

    auth,

    adminOnly,

    authController.getAllUsers

);

//------------------------------------------------------
// Search Users
//------------------------------------------------------

router.get(

    "/admin/search",

    auth,

    adminOnly,

    authController.searchUsers

);
//------------------------------------------------------
// Get User By ID
//------------------------------------------------------

router.get(

    "/admin/users/:id",

    auth,

    adminOnly,

    authController.getUserById

);

//------------------------------------------------------
// Activate / Deactivate User
//------------------------------------------------------

router.patch(

    "/admin/users/:id/status",

    auth,

    adminOnly,

    authController.toggleUserStatus

);

//------------------------------------------------------
// Change User Role
//------------------------------------------------------

router.patch(

    "/admin/users/:id/role",

    auth,

    adminOnly,

    authController.changeUserRole

);

//------------------------------------------------------
// Restore User
//------------------------------------------------------

router.patch(

    "/admin/users/:id/restore",

    auth,

    adminOnly,

    authController.restoreUser

);

//------------------------------------------------------
// Delete User
//------------------------------------------------------

router.delete(

    "/admin/users/:id",

    auth,

    adminOnly,

    authController.deleteUser

);

// ======================================================
// PUBLIC UTILITIES
// ======================================================

//------------------------------------------------------
// Authentication Health Check
//------------------------------------------------------

router.get(

    "/health",

    authController.health

);

//------------------------------------------------------
// Username Availability
//------------------------------------------------------

router.get(

    "/check-username/:username",

    authController.checkUsername

);
//------------------------------------------------------
// DaMail Address Availability
//------------------------------------------------------

router.get(

    "/check-email/:username",

    authController.checkEmail

);

// ======================================================
// ROUTE INFORMATION
// ======================================================

router.get(

    "/",

    (

        req,

        res

    ) => {

        res.json({

            success:true,

            module:"Authentication",

            version:"5.0",

            company:

                "cAlchemy NexTech",

            endpoints:{

                register:

                    "POST /register",

                login:

                    "POST /login",

                logout:

                    "POST /logout",

                forgotPassword:

                    "POST /forgot-password",

                verifySecurity:

                    "POST /verify-security",

                resetPassword:

                    "POST /reset-password",

                currentUser:

                    "GET /me",

                validateToken:

                    "GET /validate",

                accountSummary:

                    "GET /summary",

                statistics:

                    "GET /statistics",

                refreshProfile:

                    "GET /refresh",

                updateProfile:

                    "PUT /profile",

                changePassword:

                    "PUT /change-password",

                updateStorage:

                    "PATCH /storage",

                deleteAccount:

                    "DELETE /account"

            }

        });

    }

);

// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;

// ======================================================
// END OF FILE
// ======================================================
