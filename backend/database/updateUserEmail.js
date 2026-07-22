// ======================================================
// DaMail User Email Updater
// Version 4.0
// A product of cAlchemy NexTech
// ======================================================

require("dotenv").config();

const mongoose = require("mongoose");

const User = require("../models/User");

// ======================================================
// CONFIGURATION
// ======================================================

const DEFAULT_DOMAIN =
    process.env.MAIL_DOMAIN || "damail.co.ke";

// ======================================================
// UPDATE USER EMAIL
// ======================================================

async function updateUserEmail() {

    try {

        //--------------------------------------------------
        // CONNECT DATABASE
        //--------------------------------------------------

        await mongoose.connect(

            process.env.MONGO_URI

        );

        console.log(

            "✅ MongoDB Connected"

        );

        //--------------------------------------------------
        // USERNAME
        //--------------------------------------------------

        const username =

            process.argv[2];

        if (

            !username

        ) {

            console.log(

                "\nUsage:"

            );

            console.log(

                "node updateUserEmail.js <username>\n"

            );

            process.exit(0);

        }

        //--------------------------------------------------
        // FIND USER
        //--------------------------------------------------

        const user = await User.findOne({

            username:

                username

                .toLowerCase()

        });

        if (

            !user

        ) {

            console.log(

                "❌ User not found."

            );

            process.exit(0);

        }

        //--------------------------------------------------
        // UPDATE EMAIL
        //--------------------------------------------------

        user.email =

            `${user.username}@${DEFAULT_DOMAIN}`;

        await user.save();

        console.log(

            "✅ Email Updated Successfully"

        );

        console.log(

            "Username :", user.username

        );

        console.log(

            "DaMail   :", user.email

        );

    }

    catch (error) {

        console.error(

            "❌ Update Failed"

        );

        console.error(

            error.message

        );

    }

    finally {

        await mongoose.disconnect();

        console.log(

            "👋 MongoDB Disconnected"

        );

    }

}

// ======================================================
// START
// ======================================================

updateUserEmail();