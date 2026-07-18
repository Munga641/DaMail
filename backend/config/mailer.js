// ======================================================
// DaMail Mail Transport
// Version 4.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

require("dotenv").config();

const nodemailer = require("nodemailer");

// ======================================================
// ENVIRONMENT VALIDATION
// ======================================================

const REQUIRED = [

    "SMTP_HOST",

    "SMTP_PORT",

    "SMTP_USER",

    "SMTP_PASS"

];

for(

    const variable

    of

    REQUIRED

){

    if(

        !process.env[variable]

    ){

        throw new Error(

            `Missing environment variable: ${variable}`

        );

    }

}

// ======================================================
// CREATE TRANSPORTER
// ======================================================

const transporter =

nodemailer.createTransport({

    host:

        process.env.SMTP_HOST,

    port:

        Number(

            process.env.SMTP_PORT

        ),

    secure:

        process.env.SMTP_SECURE === "true",

    auth:{

        user:

            process.env.SMTP_USER,

        pass:

            process.env.SMTP_PASS

    },

    connectionTimeout:10000,

    greetingTimeout:10000,

    socketTimeout:10000,

    tls:{

        rejectUnauthorized:false

    }

});

// ======================================================
// VERIFY SMTP
// ======================================================

async function verifySMTP(){

    try{

        await transporter.verify();

        console.log(

            "✅ SMTP Server Connected"

        );

        return true;

    }

    catch(error){

        console.error(

            "❌ SMTP Connection Failed"

        );

        console.error(

            error.message

        );

        return false;

    }

}

// ======================================================
// SEND MAIL
// ======================================================

async function sendMail(options){

    return transporter.sendMail({

        from:

            `"DaMail" <${process.env.SMTP_USER}>`,

        ...options

    });

}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    transporter,

    sendMail,

    verifySMTP

};