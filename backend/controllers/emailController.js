// ======================================================
// DaMail Email Controller
// Version 6.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const mongoose =

    require("mongoose");

const {

    randomUUID

} = require("crypto");

const Email =

    require(

        "../models/Email"

    );

const User =

    require(

        "../models/User"

    );

const Notification =

32
    require(

        "../models/Notification"

    );

const {

    sendEmail

} = require(

    "../services/sendEmail"

);

const {

    sendReply

} = require(

    "../services/sendReply"

);

const {

    syncInbox

} = require(

    "../services/mailSync"

);

const {

    searchEmails

} = require(

    "../services/searchEmails"

);

// ======================================================
// CONSTANTS
// ======================================================

const MAILBOX = Object.freeze({

    INBOX:

        "inbox",

    SENT:

        "sent",

    DRAFTS:

        "drafts",

    TRASH:

        "trash",

    SPAM:

        "spam",

    ARCHIVE:

        "archive"

});

const STATUS = Object.freeze({

    SENT:

        "sent",

    DELIVERED:

        "delivered",

    FAILED:

        "failed",

    DRAFT:

        "draft"

});

const DEFAULT_LIMIT = 50;

const MAX_LIMIT = 200;

// ======================================================
// HELPERS
// ======================================================

function isValidObjectId(

    id

){

    return mongoose.Types.ObjectId.isValid(

        id

    );

}

function generateDraftMessageId(){

    return `<draft-${randomUUID()}@damail.local>`;

}

function parseLimit(

    value

){

    const limit =

        Number(

            value

        );

    if(

        Number.isNaN(

            limit

        )

    ){

        return DEFAULT_LIMIT;

    }

    return Math.min(

        Math.max(

            limit,

            1

        ),

        MAX_LIMIT

    );

}

function parsePage(

    value

){

    const page =

        Number(

            value

        );

    if(

        Number.isNaN(

            page

        ) ||

        page < 1

    ){

        return 1;

    }

    return page;

}

function pagination(

    req

){

    const page =

        parsePage(

            req.query.page

        );

    const limit =

        parseLimit(

            req.query.limit

        );

    return {

        page,

        limit,

        skip:

            (

                page - 1

            ) * limit

    };

}

// ======================================================
// PART 2
// COMMON MAILBOX HELPERS
// ======================================================

// ======================================================
// COMMON MAILBOX HELPERS
// ======================================================

async function findEmail(

    emailId,

    owner

){

    if(

        !isValidObjectId(

            emailId

        )

    ){

        return null;

    }

    return await Email.findOne({

        _id:

            emailId,

        owner

    });

}

async function getMailboxEmails({

    owner,

    mailbox,

    filter = {},

    page = 1,

    limit = DEFAULT_LIMIT,

    sort = {

        createdAt:-1

    }

}){

    const query = {

        owner,

        ...filter

    };

    if(mailbox){

        query.mailbox = mailbox;

    }

    const total =

        await Email.countDocuments(

            query

        );

    const emails =

        await Email.find(

            query

        )

        .sort(

            sort

        )

        .skip(

            (page - 1) * limit

        )

        .limit(

            limit

        );

    return {

        success:true,

        total,

        page,

        limit,

        pages:

            Math.ceil(

                total / limit

            ),

        emails

    };

}

function mailboxResponse(

    res,

    result

){

    return res.status(200).json(

        result

    );

}

function notFound(

    res,

    message =

        "Email not found."

){

    return res.status(404).json({

        success:false,

        message

    });

}

function badRequest(

    res,

    message

){

    return res.status(400).json({

        success:false,

        message

    });

}

function serverError(

    res,

    error

){

    console.error(

        error

    );

    return res.status(500).json({

        success:false,

        message:

            error.message ||

            "Internal Server Error."

    });

}

// ======================================================
// PART 3
// INBOX
// ======================================================
// ======================================================
// INBOX
// ======================================================

async function getInbox(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.INBOX,

                page,

                limit,

                filter:{

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// UNREAD EMAILS
// ======================================================

async function getUnreadEmails(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.INBOX,

                page,

                limit,

                filter:{

                    isRead:false,

                    isDeleted:false,

                    isSpam:false,

                    isArchived:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// STARRED EMAILS
// ======================================================

async function getStarredEmails(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    null,

                page,

                limit,

                filter:{

                    isStarred:true,

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// IMPORTANT EMAILS
// ======================================================

async function getImportantEmails(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    null,

                page,

                limit,

                filter:{

                    isImportant:true,

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 4
// SENT MAIL
// ======================================================
// ======================================================
// SENT MAIL
// ======================================================

async function getSent(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.SENT,

                page,

                limit,

                filter:{

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// SENT EMAIL COUNT
// ======================================================

async function getSentCount(

    req,

    res

){

    try{

        const total =

            await Email.countDocuments({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.SENT,

                isDeleted:false

            });

        return res.status(200).json({

            success:true,

            total

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// SENT EMAILS BY THREAD
// ======================================================

async function getSentThread(

    req,

    res

){

    try{

        const {

            id

        } = req.params;

        if(

            !isValidObjectId(

                id

            )

        ){

            return badRequest(

                res,

                "Invalid email ID."

            );

        }

        const email =

            await findEmail(

                id,

                req.user._id

            );

        if(

            !email

            ||

            email.mailbox !==

            MAILBOX.SENT

        ){

            return notFound(

                res

            );

        }

        const thread =

            await Email.find({

                owner:

                    req.user._id,

                threadId:

                    email.threadId

            })

            .sort({

                threadPosition:1,

                createdAt:1

            });

        return res.status(200).json({

            success:true,

            emails:

                thread

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 5
// DRAFTS
// ======================================================
// ======================================================
// DRAFTS
// ======================================================

async function getDrafts(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.DRAFTS,

                page,

                limit,

                filter:{

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// SAVE DRAFT
// ======================================================

async function saveDraft(

    req,

    res

){

    try{

        const {
            
            recipients = [],
            
            to = [],
            
            subject = "",
            
            body = "",
            
            htmlBody = "",
            
            attachments = [],
            
            labels = [],
            
            priority = "normal"
        
        } = req.body;
        
        const sender = {
            
            email:
            
                req.user.mailbox ||
                
                req.user.damailAddress ||
                
                req.user.email,
                
            name:
            
                req.user.displayName ||
                
                req.user.username

        };
        
        const finalRecipients = (
            
            recipients.length
            
            ? recipients
            
            : to
        
        ).map(recipient =>
            
            typeof recipient === "string"
             
                ? {
                
                    email: recipient,
                
                    name: ""
            
                }
                 
                : recipient
            
        );

        const draft =

            new Email({

                owner:

                    req.user._id,

                sender,

                to:

                    finalRecipients,

                subject,

                body,

                htmlBody,

                attachments,

                labels,

                priority,

                messageId:

                    generateDraftMessageId(),

                mailbox:

                    MAILBOX.DRAFTS,

                status:

                    STATUS.DRAFT,

                isRead:true

            });

        await draft.save();

        return res.status(201).json({

            success:true,

            message:

                "Draft saved successfully.",

            draft

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// UPDATE DRAFT
// ======================================================

function normalizeDraftRecipients(

    value

){

    const values =

        Array.isArray(

            value

        )

            ? value

            : typeof value === "string"

                ? value.split(",")

                : value

                    ? [

                        value

                    ]

                    : [];

    return values

        .map(

            recipient => {

                if(

                    typeof recipient === "string"

                ){

                    return {

                        user:null,

                        email:

                            recipient.trim(),

                        name:""

                    };

                }

                if(

                    recipient &&

                    typeof recipient === "object"

                ){

                    return {

                        user:

                            recipient.user ||

                            null,

                        email:

                            String(

                                recipient.email ||

                                ""

                            ).trim(),

                        name:

                            recipient.name ||

                            ""

                    };

                }

                return null;

            }

        )

        .filter(

            recipient =>

                recipient?.email

        );

}

async function updateDraft(

    req,

    res

){

    try{

        const draft =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !draft ||

            draft.mailbox !==

            MAILBOX.DRAFTS

        ){

            return notFound(

                res,

                "Draft not found."

            );

        }

        const recipientSource =

            req.body.recipients ??

            req.body.to;

        Object.assign(

            draft,

            {

                sender:

                    req.body.sender ??

                    draft.sender,

                to:

                    recipientSource === undefined

                        ? draft.to

                        : normalizeDraftRecipients(

                            recipientSource

                        ),
                cc:

                    req.body.cc === undefined

                        ? draft.cc

                        : normalizeDraftRecipients(

                            req.body.cc

                        ),
                bcc:

                    req.body.bcc === undefined

                        ? draft.bcc

                        : normalizeDraftRecipients(

                            req.body.bcc

                        ),

                subject:

                    req.body.subject ??

                    draft.subject,

                body:

                    req.body.body ??

                    draft.body,

                htmlBody:

                    req.body.htmlBody ??

                    draft.htmlBody,

                attachments:

                    req.body.attachments ??

                    draft.attachments,

                labels:

                    req.body.labels ??

                    draft.labels,

                priority:

                    req.body.priority ??

                    draft.priority

            }

        );

        await draft.save();

        return res.status(200).json({

            success:true,

            message:

                "Draft updated successfully.",

            draft

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// DELETE DRAFT
// ======================================================

async function deleteDraft(

    req,

    res

){

    try{

        const draft =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !draft ||

            draft.mailbox !==

            MAILBOX.DRAFTS

        ){

            return notFound(

                res,

                "Draft not found."

            );

        }

        await draft.deleteOne();

        return res.status(200).json({

            success:true,

            message:

                "Draft deleted successfully."

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 6
// TRASH
// ======================================================
// ======================================================
// TRASH
// ======================================================

async function getTrash(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.TRASH,

                page,

                limit,

                filter:{

                    isDeleted:true

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// MOVE TO TRASH
// ======================================================

async function moveToTrash(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.previousMailbox =

            email.mailbox;

        email.mailbox =

            MAILBOX.TRASH;

        email.isDeleted =

            true;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email moved to Trash.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// RESTORE EMAIL
// ======================================================

async function restoreEmail(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        if(
            !email.previousMailbox
        ){
            return badRequest(
                res,
                "The email's previous mailbox is unavailable."
            );
        }

        email.mailbox =

            email.previousMailbox;

        email.previousMailbox =

            null;

        email.isArchived =

            email.mailbox === MAILBOX.ARCHIVE;

        email.isSpam =

            email.mailbox === MAILBOX.SPAM;

        email.isDeleted =

            false;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email restored successfully.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// EMPTY TRASH
// ======================================================

async function emptyTrash(

    req,

    res

){

    try{

        const result =

            await Email.deleteMany({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.TRASH

            });

        return res.status(200).json({

            success:true,

            deleted:

                result.deletedCount,

            message:

                "Trash emptied successfully."

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// DELETE PERMANENTLY
// ======================================================

async function deletePermanently(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        await email.deleteOne();

        return res.status(200).json({

            success:true,

            message:

                "Email permanently deleted."

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 7
// SPAM
// ======================================================

// ======================================================
// SPAM
// ======================================================

async function getSpam(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.SPAM,

                page,

                limit,

                filter:{

                    isSpam:true,

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// MARK AS SPAM
// ======================================================

async function markSpam(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.previousMailbox =

            email.mailbox;

        email.mailbox =

            MAILBOX.SPAM;

        email.isSpam =

            true;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email marked as spam.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// REMOVE FROM SPAM
// ======================================================

async function removeSpam(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        if(
            !email.previousMailbox
        ){
            return badRequest(
                res,
                "The email's previous mailbox is unavailable."
            );
        }

        email.mailbox =

            email.previousMailbox;

        email.previousMailbox =

            null;

        email.isSpam =

            false;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email removed from spam.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 8
// ARCHIVE
// ======================================================
// ======================================================
// ARCHIVE
// ======================================================

async function getArchive(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox:

                    MAILBOX.ARCHIVE,

                page,

                limit,

                filter:{

                    isArchived:true,

                    isDeleted:false

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// ARCHIVE EMAIL
// ======================================================

async function archiveEmail(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.previousMailbox =

            email.mailbox;

        email.mailbox =

            MAILBOX.ARCHIVE;

        email.isArchived =

            true;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email archived successfully.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// RESTORE FROM ARCHIVE
// ======================================================

async function restoreArchive(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        if(
            !email.previousMailbox
        ){
            return badRequest(
                res,
                "The email's previous mailbox is unavailable."
            );
        }

        email.mailbox =

            email.previousMailbox;

        email.previousMailbox =

            null;

        email.isArchived =

            false;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email restored from archive.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 9
// SEARCH & STATISTICS
// ======================================================

// ======================================================
// SEARCH
// ======================================================

async function searchEmailsController(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const keyword =

            (

                req.query.q ||

                ""

            )

            .trim();

        const query = {

            owner:

                req.user._id,

            isDeleted:false

        };

        if(

            keyword

        ){

            query.$or = [

                {

                    subject:{

                        $regex:

                            keyword,

                        $options:"i"

                    }

                },

                {

                    body:{

                        $regex:

                            keyword,

                        $options:"i"

                    }

                },

                {

                    "sender.email":{

                        $regex:

                            keyword,

                        $options:"i"

                    }

                },

                {

                    "sender.name":{

                        $regex:

                            keyword,

                        $options:"i"

                    }

                }

            ];

        }

        const total =

            await Email.countDocuments(

                query

            );

        const emails =

            await Email.find(

                query

            )

            .sort({

                createdAt:-1

            })

            .skip(

                (page - 1) * limit

            )

            .limit(

                limit

            );

        return res.status(200).json({

            success:true,

            total,

            page,

            limit,

            pages:

                Math.ceil(

                    total / limit

                ),

            emails

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// MAILBOX STATISTICS
// ======================================================

async function getStatistics(

    req,

    res

){

    try{

        const owner =

            req.user._id;

        const [

            inbox,

            sent,

            drafts,

            trash,

            spam,

            archive,

            unread,

            starred

        ] = await Promise.all([

            Email.countDocuments({

                owner,

                mailbox:

                    MAILBOX.INBOX,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:

                    MAILBOX.SENT,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:

                    MAILBOX.DRAFTS,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                mailbox:

                    MAILBOX.TRASH

            }),

            Email.countDocuments({

                owner,

                mailbox:

                    MAILBOX.SPAM

            }),

            Email.countDocuments({

                owner,

                mailbox:

                    MAILBOX.ARCHIVE

            }),

            Email.countDocuments({

                owner,

                isRead:false,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                isStarred:true,

                isDeleted:false

            })

        ]);

        return res.status(200).json({

            success:true,

            statistics:{

                inbox,

                sent,

                drafts,

                trash,

                spam,

                archive,

                unread,

                starred

            }

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 10
// SINGLE EMAIL
// ======================================================

// ======================================================
// GET SINGLE EMAIL
// ======================================================

async function getEmail(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        if(

            !email.isRead

        ){

            email.isRead = true;

            email.readAt =

                new Date();

            await email.save();

        }

        return res.status(200).json({

            success:true,

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// GET EMAIL THREAD
// ======================================================

async function getThread(

    req,

    res

){

    try{

        const {

            threadId

        } = req.params;

        const emails =

            await Email.find({

                owner:

                    req.user._id,

                threadId

            })

            .sort({

                threadPosition:1,

                createdAt:1

            });

        return res.status(200).json({

            success:true,

            total:

                emails.length,

            emails

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 11
// COMPOSE / SEND EMAIL
// ======================================================
// ======================================================
// COMPOSE / SEND EMAIL
// ======================================================

async function sendEmailController(

    req,

    res

){

    try{    
        
        const {
            
            recipients = [],
            
            to = [],
            
            subject = "",
            
            body = "",

            htmlBody = "",
            
            attachments = [],
            
            labels = [],
            
            priority = "normal"
        
        } = req.body;

        const uploadedAttachments =
        
            req.file
            
                ? [
                    
                    {
                        
                        filename:
                        
                            req.file.filename,
                            
                            
                        originalName:
                        
                            req.file.originalname,
                            
                        mimeType:
                        
                            req.file.mimetype,
                            
                        size:
                        
                            req.file.size,
                            
                            
                        path:
                        
                            req.file.path
                        
                    }
                
                ]
                
                : req.files
                
                    ? req.files.map(file => ({
                        
                        filename:
                        
                            file.filename,
                            
                        originalName:
                        
                            file.originalname,
                            
                        mimeType:
                        
                            file.mimetype,
                            
                        size:
                        
                            file.size, 
                            
                        path:
                        
                            file.path
                        
                    }))
                    
                    : [];

        const sender = {
            
            email:
            
                req.user.mailbox ||
                
                req.user.damailAddress ||
                
                req.user.email,
                
            name:
            
                req.user.displayName ||
                
                req.user.username
            
        };
            
        const recipientSource =

            Array.isArray(recipients) && recipients.length

                ? recipients

                : recipients || to;

        const recipientList =

            Array.isArray(recipientSource)

                ? recipientSource

                : String(recipientSource || "")

                    .split(",")

                    .map(recipient => recipient.trim())

                    .filter(Boolean);
                    
        const finalRecipients =
        
            recipientList.map(
                
                recipient =>
                    
                    typeof recipient === "string"
                    
                        ? {
                            
                            email:
                            
                                recipient,
                                
                            name:
                            
                                ""
                            
                        }
                        
                        : recipient
                    
            );
            
        const result =
            
            await sendEmail({
                
                owner:
                
                req.user._id,
                
                sender,
                
                recipients: finalRecipients,
                
                subject,
                
                body,
                
                htmlBody,
                
                attachments:
                
                    uploadedAttachments.length
                    
                        ?
                        
                        uploadedAttachments

                        :
                        
                        attachments,
                
                labels,
                
                priority
            
            
        });

        return res.status(201).json({

            success:true,

            message:

                "Email sent successfully.",

            ...result

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// REPLY
// ======================================================

async function replyToEmail(

    req,

    res

){

    try{

        const result =

            await sendReply(

                req.params.id,

                req.body.body,

                req.user._id

            );

        return res.status(201).json({

            success:true,

            message:

                "Reply sent successfully.",

            ...result

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// REPLY ALL
// ======================================================

async function replyAll(

    req,

    res

){

    try{

        const result =

            await sendReply(

                req.params.id,

                req.body.body,

                req.user._id

            );

        return res.status(201).json({

                success:true,

                message:

                    "Reply sent to all recipients.",

                ...result

            });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// FORWARD EMAIL
// ======================================================

async function forwardEmail(

    req,

    res

){

    try{

        const original =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !original

        ){

            return notFound(

                res

            );

        }

        const {
            
            recipients = [],
            
            to = [],
            
            subject = "",
            
            body = "",
            
            htmlBody = "",
            
            attachments = [],
            
            labels = [],
            
            priority = "normal"
        
        } = req.body;
        
        const sender = {
            
            email:
            
                req.user.mailbox ||
                
                req.user.damailAddress ||
                
                req.user.email,
                
            name:
            
                req.user.displayName ||
                
                req.user.username
            
        };
        
        const finalRecipients = (
            
            recipients.length
            
                ? recipients
                
                : to
            
        
        ).map(recipient =>
            
            typeof recipient === "string"
            
                ? {
                    
                    email: recipient,
                    
                    name: ""
                
                }
                
                : recipient
            
        );

        const result =

            await sendEmail({

                owner:

                    req.user._id,

                sender,

                recipients: finalRecipients,

                subject:

                    subject ||

                    `Fwd: ${original.subject}`,

                body:

                    body ||

                    original.body,

                htmlBody:

                    htmlBody ||

                    original.htmlBody,

                attachments:

                    attachments.length

                        ?

                        attachments

                        :

                        original.attachments,

                labels,

                priority

            });

        return res.status(201).json({

            success:true,

            message:

                "Email forwarded successfully.",

            ...result

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 12
// EMAIL STATUS
// ======================================================
// ======================================================
// EMAIL STATUS
// ======================================================

//------------------------------------------------------
// MARK AS READ
//------------------------------------------------------

async function markAsRead(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.isRead = true;

        email.readAt =

            new Date();

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email marked as read.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// MARK AS UNREAD
//------------------------------------------------------

async function markAsUnread(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.isRead = false;

        email.readAt =

            null;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email marked as unread.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// STAR EMAIL
//------------------------------------------------------

async function starEmail(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.isStarred = true;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email starred.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// REMOVE STAR
//------------------------------------------------------

async function unstarEmail(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.isStarred = false;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Star removed.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// MARK IMPORTANT
//------------------------------------------------------

async function markImportant(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.isImportant = true;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email marked as important.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// REMOVE IMPORTANT
//------------------------------------------------------

async function removeImportant(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.isImportant = false;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email removed from important.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 13
// LABELS & SYNCHRONIZATION
// ======================================================
// ======================================================
// LABELS
// ======================================================

//------------------------------------------------------
// UPDATE LABELS
//------------------------------------------------------

async function updateLabels(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        email.labels =

            Array.isArray(

                req.body.labels

            )

                ?

                req.body.labels

                :

                [];

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Labels updated successfully.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// ADD LABEL
//------------------------------------------------------

async function addLabel(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        const {

            label

        } = req.body;

        if(

            !label ||

            !label.trim()

        ){

            return badRequest(

                res,

                "Label is required."

            );

        }

        if(

            !email.labels.includes(

                label.trim()

            )

        ){

            email.labels.push(

                label.trim()

            );

            await email.save();

        }

        return res.status(200).json({

            success:true,

            message:

                "Label added successfully.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// REMOVE LABEL
//------------------------------------------------------

async function removeLabel(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        const {

            label

        } = req.body;

        email.labels =

            email.labels.filter(

                item =>

                    item !== label

            );

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Label removed successfully.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// MAIL SYNCHRONIZATION
// ======================================================

//------------------------------------------------------
// SYNCHRONIZE MAILBOX
//------------------------------------------------------

async function synchronizeMailbox(

    req,

    res

){

    try{

        await syncInbox();

        return res.status(200).json({

            success:true,

            message:

                "Mailbox synchronized successfully."

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 14
// EXPORTS
// ======================================================


// ======================================================
// END OF PART 1-14
// ======================================================
// ======================================================
// PART 15
// MAILBOX UTILITIES
// ======================================================

//------------------------------------------------------
// GENERIC MAILBOX
//------------------------------------------------------

async function getMailbox(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const mailbox =

            (

                req.query.mailbox ||

                MAILBOX.INBOX

            )

            .toLowerCase();

        if(

            !Object.values(

                MAILBOX

            ).includes(

                mailbox

            )

        ){

            return badRequest(

                res,

                "Invalid mailbox."

            );

        }

        const result =

            await getMailboxEmails({

                owner:

                    req.user._id,

                mailbox,

                page,

                limit,

                filter:{

                    isDeleted:

                        mailbox ===

                        MAILBOX.TRASH,

                    isSpam:

                        mailbox ===

                        MAILBOX.SPAM,

                    isArchived:

                        mailbox ===

                        MAILBOX.ARCHIVE

                }

            });

        return mailboxResponse(

            res,

            result

        );

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// MAILBOX EXISTS
//------------------------------------------------------

async function mailboxExists(

    owner,

    mailbox

){

    return await Email.exists({

        owner,

        mailbox

    });

}

//------------------------------------------------------
// MAILBOX COUNT
//------------------------------------------------------

async function mailboxCount(

    owner,

    mailbox,

    filter = {}

){

    return await Email.countDocuments({

        owner,

        mailbox,

        ...filter

    });

}

// ======================================================
// PART 16
// MAILBOX STATISTICS
// ======================================================

//------------------------------------------------------
// MAILBOX STATISTICS
//------------------------------------------------------

async function mailboxStatistics(

    req,

    res

){

    try{

        const owner =

            req.user._id;

        const [

            inbox,

            sent,

            drafts,

            trash,

            spam,

            archive,

            unread,

            starred,

            important,

            total

        ] = await Promise.all([

            mailboxCount(

                owner,

                MAILBOX.INBOX,

                {

                    isDeleted:false

                }

            ),

            mailboxCount(

                owner,

                MAILBOX.SENT

            ),

            mailboxCount(

                owner,

                MAILBOX.DRAFTS

            ),

            mailboxCount(

                owner,

                MAILBOX.TRASH

            ),

            mailboxCount(

                owner,

                MAILBOX.SPAM

            ),

            mailboxCount(

                owner,

                MAILBOX.ARCHIVE

            ),

            Email.countDocuments({

                owner,

                isRead:false,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                isStarred:true,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                isImportant:true,

                isDeleted:false

            }),

            Email.countDocuments({

                owner,

                isDeleted:false

            })

        ]);

        return res.status(200).json({

            success:true,

            statistics:{

                total,

                inbox,

                sent,

                drafts,

                trash,

                spam,

                archive,

                unread,

                starred,

                important

            }

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 17
// MAIL SYNCHRONIZATION
// ======================================================

//------------------------------------------------------
// SYNCHRONIZE MAILBOX
//------------------------------------------------------

async function syncMailbox(

    req,

    res

){

    try{

        const result =

            await syncInbox(

                req.user

            );

        return res.status(200).json({

            success:true,

            message:

                "Mailbox synchronized successfully.",

            result

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// SYNCHRONIZATION STATUS
//------------------------------------------------------

async function synchronizationStatus(

    req,

    res

){

    try{

        return res.status(200).json({

            success:true,

            synchronized:true,

            service:

                "IMAP",

            account:

                process.env.IMAP_USER ||

                process.env.SMTP_USER

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 18
// LABELS
// ======================================================

//------------------------------------------------------
// GET ALL LABELS
//------------------------------------------------------

async function getLabels(

    req,

    res

){

    try{

        const labels =

            await Email.distinct(

                "labels",

                {

                    owner:

                        req.user._id,

                    isDeleted:false

                }

            );

        labels.sort();

        return res.status(200).json({

            success:true,

            total:

                labels.length,

            labels

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// GET EMAILS BY LABEL
//------------------------------------------------------

async function getEmailsByLabel(

    req,

    res

){

    try{

        const {

            page,

            limit

        } = pagination(

            req

        );

        const label =

            (

                req.params.label ||

                ""

            ).trim();

        if(

            !label

        ){

            return badRequest(

                res,

                "Label is required."

            );

        }

        const total =

            await Email.countDocuments({

                owner:

                    req.user._id,

                labels:

                    label,

                isDeleted:false

            });

        const emails =

            await Email.find({

                owner:

                    req.user._id,

                labels:

                    label,

                isDeleted:false

            })

            .sort({

                createdAt:-1

            })

            .skip(

                (page - 1) * limit

            )

            .limit(

                limit

            );

        return res.status(200).json({

            success:true,

            label,

            total,

            page,

            limit,

            pages:

                Math.ceil(

                    total / limit

                ),

            emails

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 19
// BULK EMAIL
// ======================================================

//------------------------------------------------------
// SEND BULK EMAIL
//------------------------------------------------------

async function sendBulkEmail(

    req,

    res

){

    try{

        const {

            sender,

            recipients = [],

            subject = "",

            body = "",

            htmlBody = "",

            attachments = [],

            labels = [],

            priority = "normal"

        } = req.body;

        if(

            !Array.isArray(

                recipients

            ) ||

            recipients.length === 0

        ){

            return badRequest(

                res,

                "At least one recipient is required."

            );

        }

        const results = [];

        for(

            const recipient

            of recipients

        ){

            try{

                const result =

                    await sendEmail({

                        owner:

                            req.user._id,

                        sender,

                        recipients:[

                            recipient

                        ],

                        subject,

                        body,

                        htmlBody,

                        attachments,

                        labels,

                        priority

                    });

                results.push({

                    recipient:

                        recipient.email,

                    success:true,

                    result

                });

            }

            catch(error){

                results.push({

                    recipient:

                        recipient.email,

                    success:false,

                    message:

                        error.message

                });

            }

        }

        const successful =

            results.filter(

                item =>

                    item.success

            ).length;

        const failed =

            results.length -

            successful;

        return res.status(200).json({

            success:

                failed === 0,

            message:

                "Bulk email operation completed.",

            total:

                results.length,

            successful,

            failed,

            results

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 20
// ARCHIVE COMPATIBILITY
// ======================================================

//------------------------------------------------------
// UNARCHIVE EMAIL
//------------------------------------------------------

async function unarchiveEmail(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        if(
            !email.previousMailbox
        ){
            return badRequest(
                res,
                "The email's previous mailbox is unavailable."
            );
        }

        email.mailbox =

            email.previousMailbox;

        email.previousMailbox =

            null;

        email.isArchived =

            false;

        await email.save();

        return res.status(200).json({

            success:true,

            message:

                "Email restored from archive.",

            email

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// ARCHIVE STATUS
//------------------------------------------------------

async function archiveStatus(

    req,

    res

){

    try{

        const email =

            await findEmail(

                req.params.id,

                req.user._id

            );

        if(

            !email

        ){

            return notFound(

                res

            );

        }

        return res.status(200).json({

            success:true,

            archived:

                email.isArchived,

            mailbox:

                email.mailbox

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 21
// EXPORT ALIGNMENT
// ======================================================

module.exports = {

    //--------------------------------------------------
    // Mailbox
    //--------------------------------------------------

    getMailbox,

    getInbox,

    getUnreadEmails,

    getStarredEmails,

    getImportantEmails,

    getSent,

    getSentCount,

    getSentThread,

    getDrafts,

    getTrash,

    getSpam,

    getArchive,

    //--------------------------------------------------
    // Search & Statistics
    //--------------------------------------------------

    searchEmails:
    
        searchEmailsController,
        
    mailboxStatistics,
    
    getStatistics:
    
        mailboxStatistics,
    //--------------------------------------------------
    // Email Retrieval
    //--------------------------------------------------

    getEmail,

    getThread,

    //--------------------------------------------------
    // Compose
    //--------------------------------------------------

    sendEmail:

        sendEmailController,

    sendBulkEmail,

    //--------------------------------------------------
    // Drafts
    //--------------------------------------------------

    saveDraft,

    updateDraft,

    deleteDraft,

    //--------------------------------------------------
    // Replies
    //--------------------------------------------------

    replyToEmail,

    replyAll,

    forwardEmail,

    //--------------------------------------------------
    // Status
    //--------------------------------------------------

    markAsRead,

    markAsUnread,

    starEmail,

    unstarEmail,

    markImportant,

    removeImportant,

    //--------------------------------------------------
    // Trash
    //--------------------------------------------------

    moveToTrash,

    restoreEmail,

    deletePermanently,

    emptyTrash,

    //--------------------------------------------------
    // Spam
    //--------------------------------------------------

    markSpam,

    removeSpam,

    //--------------------------------------------------
    // Archive
    //--------------------------------------------------

    archiveEmail,

    restoreArchive,

    unarchiveEmail,

    archiveStatus,

    //--------------------------------------------------
    // Labels
    //--------------------------------------------------

    getLabels,

    getEmailsByLabel,

    updateLabels,

    addLabel,

    removeLabel,

    //--------------------------------------------------
    // Synchronization
    //--------------------------------------------------

    syncMailbox,

    synchronizeMailbox:

        syncMailbox,

    synchronizationStatus

};

// ======================================================
// PART 22
// CONTROLLER VERIFICATION
// ======================================================

//------------------------------------------------------
// EMAIL CONTROLLER HEALTH CHECK
//------------------------------------------------------

async function controllerHealth(

    req,

    res

){

    try{

        return res.status(200).json({

            success:true,

            controller:

                "Email Controller",

            version:

                "6.0",

            company:

                "cAlchemy NexTech",

            status:

                "Healthy",

            services:{

                sendEmail:

                    typeof sendEmail ===

                    "function",

                sendReply:

                    typeof sendReply ===

                    "function",

                mailSync:

                    typeof syncInbox ===

                    "function"

            },

            models:{

                Email:

                    typeof Email ===

                    "function",

                User:

                    typeof User ===

                    "function",

                Notification:

                    typeof Notification ===

                    "function"

            },

            timestamp:

                new Date()

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

//------------------------------------------------------
// CONTROLLER INFORMATION
//------------------------------------------------------

async function controllerInfo(

    req,

    res

){

    try{

        return res.status(200).json({

            success:true,

            module:

                "DaMail Email Controller",

            version:

                "6.0",

            author:

                "cAlchemy NexTech",

            description:

                "Handles email operations for DaMail.",

            features:[

                "Inbox",

                "Sent",

                "Drafts",

                "Trash",

                "Spam",

                "Archive",

                "Search",

                "Threading",

                "Reply",

                "Reply All",

                "Forward",

                "Bulk Email",

                "Labels",

                "Mailbox Synchronization"

            ]

        });

    }

    catch(error){

        return serverError(

            res,

            error

        );

    }

}

// ======================================================
// PART 23
// FINAL FREEZE
// ======================================================

//------------------------------------------------------
// ADD TO module.exports
//------------------------------------------------------

// Add these two functions to the existing module.exports
// created in Part 21.

controllerHealth,

controllerInfo

// ======================================================
// END OF FILE
// ======================================================
