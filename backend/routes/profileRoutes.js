// ======================================================
// DaMail Profile Routes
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

const profileController =

    require(

        "../controllers/profileController"

    );

// ======================================================
// PROFILE
// ======================================================

//------------------------------------------------------
// Get Current Profile
//------------------------------------------------------

router.get(

    "/",

    auth,

    profileController.getProfile

);

//------------------------------------------------------
// Update Profile
//------------------------------------------------------

router.put(

    "/",

    auth,

    profileController.updateProfile

);

//------------------------------------------------------
// Change Password
//------------------------------------------------------

router.patch(

    "/password",

    auth,

    profileController.changePassword

);

//------------------------------------------------------
// Update Avatar
//------------------------------------------------------

router.patch(

    "/avatar",

    auth,

    profileController.updateAvatar

);

//------------------------------------------------------
// Update Storage
//------------------------------------------------------

router.patch(

    "/storage",

    auth,

    profileController.updateStorage

);
// ======================================================
// ACCOUNT
// ======================================================

//------------------------------------------------------
// Account Summary
//------------------------------------------------------

router.get(

    "/summary",

    auth,

    profileController.getAccountSummary

);

//------------------------------------------------------
// Delete Account
//------------------------------------------------------

router.delete(

    "/account",

    auth,

    profileController.deleteAccount

);

//------------------------------------------------------
// Restore Account
//------------------------------------------------------

router.patch(

    "/account/restore",

    auth,

    profileController.restoreAccount

);

// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;

// ======================================================
// END OF FILE
// ======================================================