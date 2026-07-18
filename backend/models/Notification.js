// ======================================================
// DaMail Notification Model
// Version 3.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const mongoose = require("mongoose");

// ======================================================
// NOTIFICATION SCHEMA
// ======================================================

const notificationSchema = new mongoose.Schema(

{

    //--------------------------------------------------
    // OWNER
    //--------------------------------------------------

    user:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"User",

        required:true,

        index:true

    },

    //--------------------------------------------------
    // OPTIONAL SENDER
    //--------------------------------------------------

    sender:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"User",

        default:null

    },

    //--------------------------------------------------
    // RELATED EMAIL
    //--------------------------------------------------

    email:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"Email",

        default:null

    },

    //--------------------------------------------------
    // CONTENT
    //--------------------------------------------------

    title:{

        type:String,

        default:"",

        trim:true,

        maxlength:150

    },

    message:{

        type:String,

        required:true,

        trim:true,

        maxlength:1000

    },

    //--------------------------------------------------
    // TYPE
    //--------------------------------------------------

    type:{

        type:String,

        enum:[

            "email",

            "system",

            "security",

            "warning"

        ],

        default:"system"

    },

    //--------------------------------------------------
    // PRIORITY
    //--------------------------------------------------

    priority:{

        type:String,

        enum:[

            "low",

            "normal",

            "high"

        ],

        default:"normal"

    },

    //--------------------------------------------------
    // STATUS
    //--------------------------------------------------

    isRead:{

        type:Boolean,

        default:false

    },

    readAt:{

        type:Date,

        default:null

    },

    //--------------------------------------------------
    // UI
    //--------------------------------------------------

    icon:{

        type:String,

        default:"bell"

    },

    color:{

        type:String,

        default:"primary"

    },

    link:{

        type:String,

        default:null

    },

    action:{

        type:String,

        default:null

    },

    //--------------------------------------------------
    // EXTRA DATA
    //--------------------------------------------------

    metadata:{

        type:mongoose.Schema.Types.Mixed,

        default:{}

    },

    //--------------------------------------------------
    // DESKTOP SUPPORT
    //--------------------------------------------------

    desktopShown:{

        type:Boolean,

        default:false

    },

    deliveredAt:{

        type:Date,

        default:null

    },

    //--------------------------------------------------
    // EXPIRATION
    //--------------------------------------------------

    expiresAt:{

        type:Date,

        default:null

    }

},

{

    timestamps:true,

    versionKey:false

}

);

// ======================================================
// INDEXES
// ======================================================

notificationSchema.index({

    user:1,

    isRead:1,

    createdAt:-1

});

notificationSchema.index({

    user:1,

    type:1

});

notificationSchema.index({

    priority:1

});

notificationSchema.index({

    expiresAt:1

});

// ======================================================
// INSTANCE METHODS
// ======================================================

notificationSchema.methods.markRead = function(){

    this.isRead = true;

    this.readAt = new Date();

    return this.save();

};

notificationSchema.methods.markUnread = function(){

    this.isRead = false;

    this.readAt = null;

    return this.save();

};

notificationSchema.methods.markDelivered = function(){

    this.desktopShown = true;

    this.deliveredAt = new Date();

    return this.save();

};

notificationSchema.methods.expire = function(){

    this.expiresAt = new Date();

    return this.save();

};

// ======================================================
// QUERY HELPERS
// ======================================================

notificationSchema.query.unread = function(){

    return this.where({

        isRead:false

    });

};

notificationSchema.query.read = function(){

    return this.where({

        isRead:true

    });

};

// ======================================================
// SAFE JSON
// ======================================================

notificationSchema.set(

    "toJSON",

    {

        transform(doc,returnedObject){

            delete returnedObject.__v;

            return returnedObject;

        }

    }

);

// ======================================================
// EXPORT
// ======================================================

module.exports = mongoose.model(

    "Notification",

    notificationSchema

);