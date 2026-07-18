// ======================================================
// DaMail Administrator Seeder
// Version 3.0
// A product of cAlchemy NexTech
// ======================================================

const User = require("../models/User");

// ======================================================
// SEED ADMINISTRATOR
// ======================================================

async function seedAdministrator(){

    try{

        //----------------------------------------------
        // Check whether an administrator exists
        //----------------------------------------------

        const administrator = await User.findOne({

            role: "Administrator",

            isDeleted: false

        });

        if(administrator){

            console.log(

                "✓ Administrator account already exists."

            );

            return;

        }

        //----------------------------------------------
        // Read environment variables
        //----------------------------------------------

        const username =

            process.env.INITIAL_ADMIN_USERNAME;

        const email =

            process.env.INITIAL_ADMIN_EMAIL;

        const password =

            process.env.INITIAL_ADMIN_PASSWORD;

        //----------------------------------------------
        // Validate
        //----------------------------------------------

        if(

            !username ||

            !email ||

            !password

        ){

            throw new Error(

                "Administrator credentials are missing from the environment."

            );

        }

        //----------------------------------------------
        // Create administrator
        //----------------------------------------------

        const admin = new User({

            username,

            email,

            password,

            displayName:

                "System Administrator",

            role:

                "Administrator",

            isVerified: true,

            isActive: true

        });

        await admin.save();
                //----------------------------------------------
        // Success
        //----------------------------------------------

        console.log("");

        console.log("====================================");

        console.log("Administrator account created");

        console.log("====================================");

        console.log(

            `Username : ${username}`

        );

        console.log(

            `Email    : ${email}`

        );

        console.log(

            "Password : Loaded from environment"

        );

        console.log("");

        console.log(

            "IMPORTANT: Change the administrator password after the first login."

        );

        console.log("====================================");

        console.log("");

    }

    catch(error){

        console.error("");

        console.error("====================================");

        console.error("ADMINISTRATOR SEED FAILED");

        console.error("====================================");

        console.error(error.message);

        console.error("====================================");

        throw error;

    }

}

// ======================================================
// EXPORT
// ======================================================

module.exports = seedAdministrator;