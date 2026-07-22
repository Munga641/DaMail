// ======================================================
// DaMail Database Seeder
// Version 4.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

require("dotenv").config();

console.log(process.env.MONGO_URI);

const mongoose = require("mongoose");

const User = require("../models/User");
const Email = require("../models/Email");
const Notification = require("../models/Notification");

// ======================================================
// DATABASE CONNECTION
// ======================================================

async function connectDatabase(){

    try{

        await mongoose.connect(

            process.env.MONGO_URI

        );

        console.log(

            "✅ MongoDB Connected"

        );

    }

    catch(error){

        console.error(

            "❌ Database Connection Failed"

        );

        console.error(

            error.message

        );

        process.exit(1);

    }

}

// ======================================================
// CREATE ADMINISTRATOR
// ======================================================

async function seedAdministrator(){

    try{

        let administrator =

            await User.findOne({

                username:

                    process.env

                    .INITIAL_ADMIN_USERNAME

                    .toLowerCase()

            });

        if(

            administrator

        ){

            console.log(

                "ℹ️ Administrator already exists."

            );

            return administrator;

        }

        administrator =

            new User({

                username:

                    process.env

                    .INITIAL_ADMIN_USERNAME,

                password:

                    process.env

                    .INITIAL_ADMIN_PASSWORD,

                role:

                    "Administrator",

                displayName:

                    "System Administrator"

            });

        await administrator.save();

        console.log(

            "✅ Administrator created."

        );

        return administrator;

    }

    catch(error){

        console.error(

            "❌ Administrator creation failed."

        );

        throw error;

    }

}

// ======================================================
// CREATE WELCOME NOTIFICATION
// ======================================================

async function seedNotification(

    administrator

){

    const exists =

        await Notification.findOne({

            user:

                administrator._id,

            type:

                "system",

            title:

                "Welcome to DaMail"

        });

    if(

        exists

    ){

        console.log(

            "ℹ️ Welcome notification already exists."

        );

        return;

    }

    await Notification.create({

        user:

            administrator._id,

        title:

            "Welcome to DaMail",

        message:

            "Your DaMail server is ready. Your administrator account has been successfully initialized.",

        type:

            "system",

        priority:

            "normal",

        icon:

            "mail"

    });

    console.log(

        "✅ Welcome notification created."

    );

}
// ======================================================
// CREATE WELCOME EMAIL
// ======================================================

async function seedWelcomeEmail(

    administrator

){

    const exists =

        await Email.findOne({

            owner:

                administrator._id,

            mailbox:

                "inbox",

            subject:

                "Welcome to DaMail"

        });

    if(

        exists

    ){

        console.log(

            "ℹ️ Welcome email already exists."

        );

        return;

    }

    await Email.create({

        owner:

            administrator._id,

        sender:{

            user:null,

            email:
            `noreply@${process.env.MAIL_DOMAIN}`,

            name:"DaMail Team"

        },

        to:[

            {

                user:

                    administrator._id,

                email:

                    administrator.email,

                name:

                    administrator.displayName

            }

        ],

        subject:

            "Welcome to DaMail",

        body:

`Welcome to DaMail!

Congratulations!

Your DaMail server has been successfully initialized.

Administrator Account

Username:
${administrator.username}

Email:
${administrator.email}

Your mailbox is ready.

Thank you for choosing DaMail.

— cAlchemy NexTech`,

        htmlBody:

`<h2>Welcome to DaMail</h2>

<p>Your DaMail server has been initialized successfully.</p>

<p><strong>Username:</strong> ${administrator.username}</p>

<p><strong>Email:</strong> ${administrator.email}</p>

<p>Thank you for choosing DaMail.</p>

<p><strong>cAlchemy NexTech</strong></p>`,

        mailbox:

            "inbox",

        status:

            "delivered",

        isRead:

            false,

        priority:

            "normal",

        labels:[

            "Welcome"

        ],

        sentAt:

            new Date(),

        receivedAt:

            new Date()

    });

    console.log(

        "✅ Welcome email created."

    );

}

// ======================================================
// DISPLAY DATABASE SUMMARY
// ======================================================

async function showSummary(){

    const users =

        await User.countDocuments();

    const emails =

        await Email.countDocuments();

    const notifications =

        await Notification.countDocuments();

    console.log("");

    console.log(

        "=============================="

    );

    console.log(

        "DaMail Database Summary"

    );

    console.log(

        "=============================="

    );

    console.log(

        `Users         : ${users}`

    );

    console.log(

        `Emails        : ${emails}`

    );

    console.log(

        `Notifications : ${notifications}`

    );

    console.log(

        "=============================="

    );

}
// ======================================================
// RUN DATABASE SEED
// ======================================================

async function seedDatabase(){

    try{

        //----------------------------------------------
        // CONNECT
        //----------------------------------------------

        await connectDatabase();

        //----------------------------------------------
        // ADMINISTRATOR
        //----------------------------------------------

        const administrator =

            await seedAdministrator();

        //----------------------------------------------
        // NOTIFICATION
        //----------------------------------------------

        await seedNotification(

            administrator

        );

        //----------------------------------------------
        // WELCOME EMAIL
        //----------------------------------------------

        await seedWelcomeEmail(

            administrator

        );

        //----------------------------------------------
        // SUMMARY
        //----------------------------------------------

        await showSummary();

        console.log("");

        console.log(

            "🎉 DaMail database seeded successfully."

        );

    }

    catch(error){

        console.error("");

        console.error(

            "❌ Database seeding failed."

        );

        console.error(

            error.message

        );

        process.exitCode = 1;

    }

    finally{

        //----------------------------------------------
        // DISCONNECT
        //----------------------------------------------

        try{

            await mongoose.disconnect();

            console.log(

                "👋 MongoDB Disconnected"

            );

        }

        catch(error){

            console.error(

                "Failed to disconnect MongoDB."

            );

        }

    }

}

// ======================================================
// START
// ======================================================

seedDatabase();