// ======================================================
// DaMail Email Model
// Version 4.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const mongoose = require("mongoose");

// ======================================================
// CONSTANTS
// ======================================================

const MAILBOXES = [

    "inbox",

    "sent",

    "drafts",

    "trash",

    "spam",

    "archive"

];

const DELIVERY_STATUS = [

    "draft",

    "queued",

    "sending",

    "sent",

    "delivered",

    "failed"

];

const PRIORITIES = [

    "low",

    "normal",

    "high"

];

const emailRegex =

/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ======================================================
// ATTACHMENT SCHEMA
// ======================================================

const attachmentSchema =

new mongoose.Schema({

    filename:{

        type:String,

        required:true,

        trim:true

    },

    originalName:{

        type:String,

        default:""

    },

    mimeType:{

        type:String,

        default:"application/octet-stream"

    },

    size:{

        type:Number,

        default:0,

        min:0

    },

    path:{

        type:String,

        default:""

    },

    uploadedAt:{

        type:Date,

        default:Date.now

    }

},
{

    _id:false

});

// ======================================================
// RECIPIENT SCHEMA
// ======================================================

const recipientSchema =

new mongoose.Schema({

    user:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"User",

        default:null

    },

    email:{

        type:String,

        required:true,

        lowercase:true,

        trim:true,

        match:emailRegex

    },

    name:{

        type:String,

        default:""

    }

},
{

    _id:false

});

// ======================================================
// EMAIL SCHEMA
// ======================================================

const emailSchema =

new mongoose.Schema({

    //--------------------------------------------------
    // OWNER
    //--------------------------------------------------

    owner:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"User",

        required:true,

        index:true

    },

    //--------------------------------------------------
    // SENDER
    //--------------------------------------------------

    sender:{

        user:{

            type:mongoose.Schema.Types.ObjectId,

            ref:"User",

            default:null

        },

        email:{

            type:String,

            required:true,

            lowercase:true,

            trim:true,

            match:emailRegex

        },

        name:{

            type:String,

            default:""

        }

    },

    //--------------------------------------------------
    // RECIPIENTS
    //--------------------------------------------------

    to:{

        type:[recipientSchema],

        default:[],

        validate:{

            validator:list=>list.length>0,

            message:

                "At least one recipient is required."

        }

    },

    cc:{

        type:[recipientSchema],

        default:[]

    },

    bcc:{

        type:[recipientSchema],

        default:[]

    },

    //--------------------------------------------------
    // CONTENT
    //--------------------------------------------------

    subject:{

        type:String,

        default:"",

        trim:true,

        maxlength:500

    },

    body:{

        type:String,

        default:""

    },

    htmlBody:{

        type:String,

        default:""

    },

    snippet:{

        type:String,

        default:""

    }

});
// ======================================================
// MAILBOX
// ======================================================

emailSchema.add({

    mailbox:{

        type:String,

        enum:MAILBOXES,

        default:"inbox",

        index:true

    },

    previousMailbox:{

        type:String,

        enum:MAILBOXES,

        default:null

    }

});

// ======================================================
// DELIVERY STATUS
// ======================================================

emailSchema.add({

    status:{

        type:String,

        enum:DELIVERY_STATUS,

        default:"draft"

    },

    deliveryError:{

        type:String,

        default:null

    }

});

// ======================================================
// THREADING
// ======================================================

emailSchema.add({

    messageId:{

        type:String,

        
        sparse:true

    },

    threadId:{

        type:String,

        default:null,

        index:true

    },

    threadPosition:{

        type:Number,

        default:0

    },

    inReplyTo:{

        type:String,

        default:null

    },

    references:{

        type:[String],

        default:[]

    }

});

// ======================================================
// LABELS
// ======================================================

emailSchema.add({

    labels:{

        type:[String],

        default:[]

    }

});

// ======================================================
// ATTACHMENTS
// ======================================================

emailSchema.add({

    attachments:{

        type:[attachmentSchema],

        default:[]

    },

    hasAttachments:{

        type:Boolean,

        default:false

    },

    size:{

        type:Number,

        default:0,

        min:0

    }

});

// ======================================================
// MESSAGE FLAGS
// ======================================================

emailSchema.add({

    isRead:{

        type:Boolean,

        default:false

    },

    isStarred:{

        type:Boolean,

        default:false

    },

    isImportant:{

        type:Boolean,

        default:false

    },

    isDeleted:{

        type:Boolean,

        default:false

    },

    isSpam:{

        type:Boolean,

        default:false

    },

    isArchived:{

        type:Boolean,

        default:false

    }

});

// ======================================================
// PRIORITY
// ======================================================

emailSchema.add({

    priority:{

        type:String,

        enum:PRIORITIES,

        default:"normal"

    }

});

// ======================================================
// DELIVERY TIMES
// ======================================================

emailSchema.add({

    sentAt:{

        type:Date,

        default:null

    },

    receivedAt:{

        type:Date,

        default:Date.now

    },

    lastDraftSave:{

        type:Date,

        default:null

    }

});

// ======================================================
// IMAP / SMTP
// ======================================================

emailSchema.add({

    imapUid:{

        type:Number,

        unique:true,

        sparse:true

    },

    smtpId:{

        type:String,

        unique:true,

        sparse:true

    },

    gmailMessageId:{

        type:String,

        unique:true,

        sparse:true

    }

});

// ======================================================
// SCHEMA OPTIONS
// ======================================================

emailSchema.set(

    "timestamps",

    true

);

emailSchema.set(

    "versionKey",

    false

);

// ======================================================
// INDEXES
// ======================================================

// Inbox

emailSchema.index({

    owner:1,

    mailbox:1,

    receivedAt:-1

});

// Threads

emailSchema.index({

    owner:1,

    threadId:1

});

// ======================================================
// MESSAGE ID
// One copy of a message per mailbox owner
// ======================================================

emailSchema.index(

    {

        owner:1,

        messageId:1

    },

    {

        unique:true,

        sparse:true

    }

);

// Read

emailSchema.index({

    owner:1,

    isRead:1

});

// Starred

emailSchema.index({

    owner:1,

    isStarred:1

});

// Deleted

emailSchema.index({

    owner:1,

    isDeleted:1

});

// Archived

emailSchema.index({

    owner:1,

    isArchived:1

});

// Spam

emailSchema.index({

    owner:1,

    isSpam:1

});

// Priority

emailSchema.index({

    owner:1,

    priority:1

});

// Sender

emailSchema.index({

    "sender.email":1

});

// Status

emailSchema.index({

    status:1

});

// Full Text Search

emailSchema.index({

    subject:"text",

    body:"text"

});
// ======================================================
// PRE SAVE
// Compatible with Mongoose 9
// ======================================================

emailSchema.pre(

    "save",

    async function(){

        //------------------------------------------
        // Generate Snippet
        //------------------------------------------

        if(

            this.body

        ){

            this.snippet =

                this.body

                .replace(/\s+/g," ")

                .trim()

                .substring(

                    0,

                    180

                );

        }

        else{

            this.snippet = "";

        }

        //------------------------------------------
        // Attachment Information
        //------------------------------------------

        this.hasAttachments =

            this.attachments.length > 0;

        this.size =

            this.attachments.reduce(

                (

                    total,

                    file

                ) =>

                    total +

                    (file.size || 0),

                0

            );

        //------------------------------------------
        // Draft Timestamp
        //------------------------------------------

        if(

            this.status === "draft"

        ){

            this.lastDraftSave =

                new Date();

        }

    }

);

// ======================================================
// VIRTUALS
// ======================================================

//------------------------------------------------------
// Total Recipients
//------------------------------------------------------

emailSchema.virtual(

    "recipientCount"

).get(function(){

    return (

        this.to.length +

        this.cc.length +

        this.bcc.length

    );

});

//------------------------------------------------------
// Attachment Count
//------------------------------------------------------

emailSchema.virtual(

    "attachmentCount"

).get(function(){

    return this.attachments.length;

});

//------------------------------------------------------
// Draft Check
//------------------------------------------------------

emailSchema.virtual(

    "isDraft"

).get(function(){

    return (

        this.status === "draft"

    );

});

// ======================================================
// INSTANCE METHODS
// ======================================================

//------------------------------------------------------
// Mark Read
//------------------------------------------------------

emailSchema.methods.markAsRead =

async function(){

    this.isRead = true;

    return await this.save();

};

//------------------------------------------------------
// Mark Unread
//------------------------------------------------------

emailSchema.methods.markAsUnread =

async function(){

    this.isRead = false;

    return await this.save();

};

//------------------------------------------------------
// Star
//------------------------------------------------------

emailSchema.methods.star =

async function(){

    this.isStarred = true;

    return await this.save();

};

//------------------------------------------------------
// Unstar
//------------------------------------------------------

emailSchema.methods.unstar =

async function(){

    this.isStarred = false;

    return await this.save();

};

//------------------------------------------------------
// Move Mailbox
//------------------------------------------------------

emailSchema.methods.moveTo =

async function(mailbox){

    if(

        this.mailbox !== mailbox

    ){

        this.previousMailbox = this.mailbox;

    }

    this.mailbox = mailbox;

    return await this.save();

};

//------------------------------------------------------
// Soft Delete
//------------------------------------------------------

emailSchema.methods.softDelete =

async function(){

    this.previousMailbox = this.mailbox;

    this.isDeleted = true;

    this.mailbox = "trash";

    return await this.save();

};
// ======================================================
// STATIC METHODS
// ======================================================

//------------------------------------------------------
// Inbox
//------------------------------------------------------

emailSchema.statics.getInbox =

function(owner){

    return this.find({

        owner,

        mailbox:"inbox",

        isDeleted:false

    }).sort({

        receivedAt:-1

    });

};

//------------------------------------------------------
// Sent
//------------------------------------------------------

emailSchema.statics.getSent =

function(owner){

    return this.find({

        owner,

        mailbox:"sent",

        isDeleted:false

    }).sort({

        sentAt:-1

    });

};

//------------------------------------------------------
// Drafts
//------------------------------------------------------

emailSchema.statics.getDrafts =

function(owner){

    return this.find({

        owner,

        mailbox:"drafts",

        isDeleted:false

    }).sort({

        updatedAt:-1

    });

};

//------------------------------------------------------
// Trash
//------------------------------------------------------

emailSchema.statics.getTrash =

function(owner){

    return this.find({

        owner,

        mailbox:"trash"

    }).sort({

        updatedAt:-1

    });

};

//------------------------------------------------------
// Spam
//------------------------------------------------------

emailSchema.statics.getSpam =

function(owner){

    return this.find({

        owner,

        mailbox:"spam"

    }).sort({

        receivedAt:-1

    });

};

//------------------------------------------------------
// Archive
//------------------------------------------------------

emailSchema.statics.getArchive =

function(owner){

    return this.find({

        owner,

        mailbox:"archive"

    }).sort({

        receivedAt:-1

    });

};

//------------------------------------------------------
// Search
//------------------------------------------------------

emailSchema.statics.searchMessages =

function(owner, query){

    return this.find({

        owner,

        $text:{

            $search:query

        },

        isDeleted:false

    });

};

// ======================================================
// SAFE JSON
// ======================================================

emailSchema.set(

    "toJSON",

    {

        virtuals:true,

        transform(

            doc,

            returnedObject

        ){

            delete returnedObject.__v;

            delete returnedObject.imapUid;

            delete returnedObject.smtpId;

            delete returnedObject.gmailMessageId;

            delete returnedObject.deliveryError;

            return returnedObject;

        }

    }

);

// ======================================================
// QUERY HELPERS
// ======================================================

//------------------------------------------------------
// Unread
//------------------------------------------------------

emailSchema.query.unread =

function(){

    return this.where({

        isRead:false

    });

};

//------------------------------------------------------
// Starred
//------------------------------------------------------

emailSchema.query.starred =

function(){

    return this.where({

        isStarred:true

    });

};

//------------------------------------------------------
// Important
//------------------------------------------------------

emailSchema.query.important =

function(){

    return this.where({

        isImportant:true

    });

};

// ======================================================
// FUTURE READY HELPERS
// ======================================================

//------------------------------------------------------
// Queue Delivery
//------------------------------------------------------

emailSchema.methods.queueForDelivery =

async function(){

    this.status = "queued";

    return await this.save();

};

//------------------------------------------------------
// Mark Delivered
//------------------------------------------------------

emailSchema.methods.markDelivered =

async function(){

    this.status = "delivered";

    this.sentAt = new Date();

    return await this.save();

};

//------------------------------------------------------
// Mark Failed
//------------------------------------------------------

emailSchema.methods.markFailed =

async function(error){

    this.status = "failed";

    this.deliveryError = error;

    return await this.save();

};

// ======================================================
// EXPORT
// ======================================================

module.exports = mongoose.model(

    "Email",

    emailSchema

);
