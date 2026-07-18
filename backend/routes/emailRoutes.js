// ======================================================
// DaMail Email Routes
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

const upload = 

    require(
        
        "../middleware/upload"
    
    );

const emailController =

    require(

        "../controllers/emailController"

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

            module:"DaMail Email API",

            version:"5.0",

            company:

                "cAlchemy NexTech"

        });

    }

);

// ======================================================
// SEARCH
// ======================================================

router.get(

    "/search",

    auth,

    emailController.searchEmails

);

// ======================================================
// THREADS
// ======================================================

router.get(

    "/thread/:threadId",

    auth,

    emailController.getThread

);

// ======================================================
// MAILBOX STATISTICS
// ======================================================

router.get(

    "/statistics",

    auth,

    emailController.mailboxStatistics

);

// ======================================================
// MAIL SYNCHRONIZATION
// ======================================================

router.post(

    "/sync",

    auth,

    emailController.syncMailbox

);

// ======================================================
// LABELS
// ======================================================

// Get All Labels

router.get(

    "/labels",

    auth,

    emailController.getLabels

);

// Emails By Label

router.get(

    "/labels/:label",

    auth,

    emailController.getEmailsByLabel

);
// ======================================================
// MAILBOXS
// ======================================================

//------------------------------------------------------
// Generic Mailbox
//------------------------------------------------------

router.get(

    "/mailbox",

    auth,

    emailController.getMailbox

);

//------------------------------------------------------
// Inbox
//------------------------------------------------------

router.get(

    "/mailbox/starred",

    auth,

    emailController.getStarredEmails

);

//------------------------------------------------------
// Important
//------------------------------------------------------

router.get(

    "/mailbox/important",

    auth,

    emailController.getImportantEmails

);

//------------------------------------------------------
// Inbox
//------------------------------------------------------

router.get(

    "/mailbox/inbox",

    auth,

    emailController.getInbox

);

//------------------------------------------------------
// Sent
//------------------------------------------------------

router.get(

    "/mailbox/sent",

    auth,

    emailController.getSent

);

//------------------------------------------------------
// Drafts
//------------------------------------------------------

router.get(

    "/mailbox/drafts",

    auth,

    emailController.getDrafts

);

//------------------------------------------------------
// Trash
//------------------------------------------------------

router.get(

    "/mailbox/trash",

    auth,

    emailController.getTrash

);

//------------------------------------------------------
// Spam
//------------------------------------------------------

router.get(

    "/mailbox/spam",

    auth,

    emailController.getSpam

);

//------------------------------------------------------
// Archive
//------------------------------------------------------

router.get(

    "/mailbox/archive",

    auth,

    emailController.getArchive

);

// ======================================================
// COMPOSE
// ======================================================

//------------------------------------------------------
// Send Email
//------------------------------------------------------

router.post(

    "/send",

    auth,

    upload.array(

        "attachments",

        10

    ),

    emailController.sendEmail

);

//------------------------------------------------------
// Send Bulk Email
//------------------------------------------------------

router.post(

    "/send/bulk",

    auth,

    emailController.sendBulkEmail

);

// ======================================================
// DRAFTS
// ======================================================

//------------------------------------------------------
// Save Draft
//------------------------------------------------------

router.post(

    "/draft",

    auth,

    emailController.saveDraft

);

//------------------------------------------------------
// Update Draft
//------------------------------------------------------

router.put(

    "/draft/:id",

    auth,

    emailController.updateDraft

);

//------------------------------------------------------
// Delete Draft
//------------------------------------------------------

router.delete(

    "/draft/:id",

    auth,

    emailController.deleteDraft

);

// ======================================================
// EMAIL RETRIEVAL
// ======================================================

// NOTE:
// Keep this route AFTER all static routes above.
// Otherwise Express will interpret routes like
// /search or /statistics as an email ID.

//------------------------------------------------------
// Get Single Email
//------------------------------------------------------

router.get(

    "/:id",

    auth,

    emailController.getEmail

);
// ======================================================
// REPLIES
// ======================================================

//------------------------------------------------------
// Reply
//------------------------------------------------------

router.post(

    "/:id/reply",

    auth,

    emailController.replyToEmail

);

//------------------------------------------------------
// Reply All
//------------------------------------------------------

router.post(

    "/:id/reply-all",

    auth,

    emailController.replyAll

);

//------------------------------------------------------
// Forward
//------------------------------------------------------

router.post(

    "/:id/forward",

    auth,

    emailController.forwardEmail

);

// ======================================================
// MESSAGE STATUS
// ======================================================

//------------------------------------------------------
// Mark As Read
//------------------------------------------------------

router.patch(

    "/:id/read",

    auth,

    emailController.markAsRead

);

//------------------------------------------------------
// Mark As Unread
//------------------------------------------------------

router.patch(

    "/:id/unread",

    auth,

    emailController.markAsUnread

);

//------------------------------------------------------
// Star Email
//------------------------------------------------------

router.patch(

    "/:id/star",

    auth,

    emailController.starEmail

);

//------------------------------------------------------
// Remove Star
//------------------------------------------------------

router.patch(

    "/:id/unstar",

    auth,

    emailController.unstarEmail

);

//------------------------------------------------------
// Mark Important
//------------------------------------------------------

router.patch(

    "/:id/important",

    auth,

    emailController.markImportant

);

//------------------------------------------------------
// Remove Important
//------------------------------------------------------

router.patch(

    "/:id/unimportant",

    auth,

    emailController.removeImportant

);
// ======================================================
// MAILBOX MANAGEMENT
// ======================================================

//------------------------------------------------------
// Move To Trash
//------------------------------------------------------

router.delete(

    "/trash/empty",

    auth,

    emailController.emptyTrash

);

//------------------------------------------------------
// Move To Trash
//------------------------------------------------------

router.delete(

    "/:id",

    auth,

    emailController.moveToTrash

);

//------------------------------------------------------
// Restore Email
//------------------------------------------------------

router.patch(

    "/:id/restore",

    auth,

    emailController.restoreEmail

);

//------------------------------------------------------
// Archive Email
//------------------------------------------------------

router.patch(

    "/:id/archive",

    auth,

    emailController.archiveEmail

);

//------------------------------------------------------
// Unarchive Email
//------------------------------------------------------

router.patch(

    "/:id/unarchive",

    auth,

    emailController.unarchiveEmail

);

//------------------------------------------------------
// Mark As Spam
//------------------------------------------------------

router.patch(

    "/:id/spam",

    auth,

    emailController.markSpam

);

//------------------------------------------------------
// Remove From Spam
//------------------------------------------------------

router.patch(

    "/:id/not-spam",

    auth,

    emailController.removeSpam

);

//------------------------------------------------------
// Permanently Delete Email
//------------------------------------------------------

router.delete(

    "/:id/permanent",

    auth,

    emailController.deletePermanently

);

// ======================================================
// LABEL MANAGEMENT
// ======================================================

//------------------------------------------------------
// Add Label
//------------------------------------------------------

//------------------------------------------------------
// Update Labels
//------------------------------------------------------

router.patch(

    "/:id/labels",

    auth,

    emailController.updateLabels

);

//------------------------------------------------------
// Add Label
//------------------------------------------------------

router.post(

    "/:id/labels",

    auth,

    emailController.addLabel

);
//------------------------------------------------------
// Remove Label
//------------------------------------------------------

router.delete(

    "/:id/labels/:label",

    auth,

    emailController.removeLabel

);

// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;

// ======================================================
// END OF FILE
// ======================================================
