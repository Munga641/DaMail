// ======================================================
// DaMail Attachment Routes
// Version 1.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const express = require("express");

const router = express.Router();

const { auth } = require("../middleware/auth");

const upload = require("../middleware/upload");

const attachmentController = require("../controllers/attachmentController");

//------------------------------------------------------
// Upload
//------------------------------------------------------

router.post(

    "/upload",

    auth,

    upload.single(

        "attachment"

    ),

    attachmentController.uploadAttachment

);

//------------------------------------------------------
// Download
//------------------------------------------------------

router.get(

    "/:filename",

    auth,

    attachmentController.downloadAttachment

);

//------------------------------------------------------
// Delete
//------------------------------------------------------

router.delete(

    "/:filename",

    auth,

    attachmentController.deleteAttachment

);

module.exports = router;