// ======================================================
// DaMail User Model
// Version 5.1
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ======================================================
// CONSTANTS
// ======================================================

const DEFAULT_DOMAIN =
    process.env.MAIL_DOMAIN || "damail.co.ke";

const DEFAULT_STORAGE = 1024;

const MAX_SECURITY_QUESTIONS = 2;

const MIN_PASSWORD_LENGTH = 8;

// ======================================================
// SECURITY QUESTION SCHEMA
// ======================================================

const securityQuestionSchema =

new mongoose.Schema({

    question:{

        type:String,

        required:true,

        trim:true

    },

    answer:{

        type:String,

        required:true,

        trim:true

    }

},
{
    _id:false
});

// ======================================================
// STORAGE SCHEMA
// ======================================================

const storageSchema =

new mongoose.Schema({

    used:{

        type:Number,

        default:0,

        min:0

    },

    total:{

        type:Number,

        default:DEFAULT_STORAGE,

        min:1

    }

},
{
    _id:false
});

// ======================================================
// USER SCHEMA
// ======================================================

const userSchema =

new mongoose.Schema({

    //--------------------------------------------------
    // ACCOUNT
    //--------------------------------------------------

    username:{

        type:String,

        required:true,

        unique:true,

        lowercase:true,

        trim:true,

        minlength:3,

        maxlength:30,

        match:/^[a-z0-9._]+$/

    },

    //--------------------------------------------------
    // DaMail ADDRESS
    //--------------------------------------------------

    email:{

        type:String,

        unique:true,

        lowercase:true,

        trim:true

    },

    //--------------------------------------------------
    // PASSWORD
    //--------------------------------------------------

    password:{

        type:String,

        required:true,

        minlength:MIN_PASSWORD_LENGTH

    },

    //--------------------------------------------------
    // PROFILE
    //--------------------------------------------------

    displayName:{

        type:String,

        default:""

    },

    avatar:{

        type:String,

        default:null

    },

    //--------------------------------------------------
    // ROLE
    //--------------------------------------------------

    role:{

        type:String,

        enum:[

            "Administrator",

            "User"

        ],

        default:"User"

    },

    //--------------------------------------------------
    // STORAGE
    //--------------------------------------------------

    storage:{

        type:storageSchema,

        default:()=>({

            used:0,

            total:DEFAULT_STORAGE

        })

    },

    //--------------------------------------------------
    // PASSWORD RESET
    //--------------------------------------------------

    resetPasswordToken:{

        type:String,

        default:null

    },

    resetPasswordExpires:{

        type:Date,

        default:null

    },

    //--------------------------------------------------
    // ACCOUNT RECOVERY
    //--------------------------------------------------

    recoveryToken:{

        type:String,

        default:null

    },

    recoveryTokenExpires:{

        type:Date,

        default:null

    },

    securityQuestions:{

        type:[

            securityQuestionSchema

        ],

        default:[],

        validate:{

            validator(questions){

                return(

                    Array.isArray(

                        questions

                    ) &&

                    questions.length <=

                    MAX_SECURITY_QUESTIONS

                );

            },

            message:

            `Maximum of ${MAX_SECURITY_QUESTIONS} security questions allowed.`

        }

    },
        //--------------------------------------------------
    // LOGIN SECURITY
    //--------------------------------------------------

    loginAttempts:{

        type:Number,

        default:0,

        min:0

    },

    lockUntil:{

        type:Date,

        default:null

    },

    //--------------------------------------------------
    // ACCOUNT STATUS
    //--------------------------------------------------

    isActive:{

        type:Boolean,

        default:true

    },

    isDeleted:{

        type:Boolean,

        default:false

    },

    //--------------------------------------------------
    // USER ACTIVITY
    //--------------------------------------------------

    lastLogin:{

        type:Date,

        default:null

    },

    lastSeen:{

        type:Date,

        default:null

    },

    lastPasswordChange:{

        type:Date,

        default:Date.now

    }

},
{

    timestamps:true,

    versionKey:false

});

// ======================================================
// INDEXES
// ======================================================
//
// NOTE:
// username and email already have unique:true,
// therefore MongoDB automatically creates indexes.
// DO NOT create username/email indexes again.
// ======================================================

userSchema.index({

    role:1

});

userSchema.index({

    isActive:1

});

userSchema.index({

    isDeleted:1

});

userSchema.index({

    recoveryToken:1

});

userSchema.index({

    resetPasswordToken:1

});

userSchema.index({

    createdAt:-1

});

// ======================================================
// PRE SAVE
// Compatible with Mongoose 9
// ======================================================

userSchema.pre(

    "save",

    async function(){

        try{

            //------------------------------------------
            // Generate DaMail Address
            //------------------------------------------

            if(

                this.isModified(

                    "username"

                ) ||

                !this.email

            ){

                this.email =

                    `${this.username}@${DEFAULT_DOMAIN}`

                    .toLowerCase();

            }

            //------------------------------------------
            // Hash Password
            //------------------------------------------

            if(

                this.isModified(

                    "password"

                )

            ){

                const salt =

                    await bcrypt.genSalt(12);

                this.password =

                    await bcrypt.hash(

                        this.password,

                        salt

                    );

            }

            //------------------------------------------
            // Hash Security Answers
            //------------------------------------------

            if(

                this.isModified(

                    "securityQuestions"

                )

            ){

                for(

                    const question

                    of

                    this.securityQuestions

                ){

                    if(

                        question.answer &&

                        !question.answer.startsWith(

                            "$2"

                        )

                    ){

                        const salt =

                            await bcrypt.genSalt(12);

                        question.answer =

                            await bcrypt.hash(

                                question.answer,

                                salt

                            );

                    }

                }

            }

        }

        catch(error){

            throw error;

        }

    }

);

// ======================================================
// INSTANCE METHODS
// ======================================================

//------------------------------------------------------
// Compare Password
//------------------------------------------------------

userSchema.methods.comparePassword =

async function(password){

    return await bcrypt.compare(

        password,

        this.password

    );

};

//------------------------------------------------------
// Compare Security Answer
//------------------------------------------------------

userSchema.methods.compareSecurityAnswer =

async function(

    index,

    answer

){

    if(

        !this.securityQuestions[index]

    ){

        return false;

    }

    return await bcrypt.compare(

        answer,

        this.securityQuestions[index].answer

    );

};
//------------------------------------------------------
// Check Account Lock
//------------------------------------------------------

userSchema.methods.isLocked =

function(){

    return (

        this.lockUntil &&

        this.lockUntil > Date.now()

    );

};

//------------------------------------------------------
// Increment Login Attempts
//------------------------------------------------------

userSchema.methods.incrementLoginAttempts =

async function(){

    this.loginAttempts += 1;

    if(

        this.loginAttempts >= 5

    ){

        this.lockUntil =

            new Date(

                Date.now() +

                (15 * 60 * 1000)

            );

    }

    return await this.save();

};

//------------------------------------------------------
// Reset Login Attempts
//------------------------------------------------------

userSchema.methods.resetLoginAttempts =

async function(){

    this.loginAttempts = 0;

    this.lockUntil = null;

    this.lastLogin = new Date();

    this.lastSeen = new Date();

    return await this.save();

};

//------------------------------------------------------
// Update Storage
//------------------------------------------------------

userSchema.methods.updateStorage =

async function(bytes){

    if(

        typeof bytes !==

        "number"

    ){

        throw new Error(

            "Storage value must be numeric."

        );

    }

    this.storage.used += bytes;

    if(

        this.storage.used < 0

    ){

        this.storage.used = 0;

    }

    if(

        this.storage.used >

        this.storage.total

    ){

        this.storage.used =

            this.storage.total;

    }

    return await this.save();

};

// ======================================================
// VIRTUALS
// ======================================================

//------------------------------------------------------
// Mailbox
//------------------------------------------------------

userSchema.virtual(

    "mailbox"

).get(function(){

    return this.email;

});

//------------------------------------------------------
// DaMail Address
//------------------------------------------------------

userSchema.virtual(

    "damailAddress"

).get(function(){

    return this.email;

});

//------------------------------------------------------
// Storage Percentage
//------------------------------------------------------

userSchema.virtual(

    "storagePercent"

).get(function(){

    if(

        this.storage.total === 0

    ){

        return 0;

    }

    return Math.round(

        (

            this.storage.used /

            this.storage.total

        ) * 100

    );

});

//------------------------------------------------------
// Remaining Storage
//------------------------------------------------------

userSchema.virtual(

    "remainingStorage"

).get(function(){

    return Math.max(

        0,

        this.storage.total -

        this.storage.used

    );

});

//------------------------------------------------------
// Avatar URL
//------------------------------------------------------

userSchema.virtual(

    "avatarUrl"

).get(function(){

    if(

        this.avatar

    ){

        return this.avatar;

    }

    return "/uploads/avatars/default.png";

});

// ======================================================
// SAFE JSON
// ======================================================

userSchema.set(

    "toJSON",

    {

        virtuals:true,

        transform(

            document,

            returnedObject

        ){

            delete returnedObject.password;

            delete returnedObject.recoveryToken;

            delete returnedObject.recoveryTokenExpires;

            delete returnedObject.resetPasswordToken;

            delete returnedObject.resetPasswordExpires;

            delete returnedObject.loginAttempts;

            delete returnedObject.lockUntil;

            return returnedObject;

        }

    }

);
// ======================================================
// STATIC METHODS
// ======================================================

//------------------------------------------------------
// Find By Username
//------------------------------------------------------

userSchema.statics.findByUsername =

function(username){

    return this.findOne({

        username:

            username

            .trim()

            .toLowerCase()

    });

};

//------------------------------------------------------
// Find By DaMail Address
//------------------------------------------------------

userSchema.statics.findByEmail =

function(email){

    return this.findOne({

        email:

            email

            .trim()

            .toLowerCase()

    });

};

//------------------------------------------------------
// Find Active Users
//------------------------------------------------------

userSchema.statics.findActiveUsers =

function(){

    return this.find({

        isActive:true,

        isDeleted:false

    });

};

//------------------------------------------------------
// Count Active Users
//------------------------------------------------------

userSchema.statics.countActiveUsers =

function(){

    return this.countDocuments({

        isActive:true,

        isDeleted:false

    });

};

// ======================================================
// QUERY HELPERS
// ======================================================

//------------------------------------------------------
// Active Accounts
//------------------------------------------------------

userSchema.query.active =

function(){

    return this.where({

        isActive:true,

        isDeleted:false

    });

};

//------------------------------------------------------
// Administrators
//------------------------------------------------------

userSchema.query.administrators =

function(){

    return this.where({

        role:"Administrator"

    });

};

//------------------------------------------------------
// Normal Users
//------------------------------------------------------

userSchema.query.users =

function(){

    return this.where({

        role:"User"

    });

};

// ======================================================
// EXPORT
// ======================================================

module.exports = mongoose.model(

    "User",

    userSchema

);