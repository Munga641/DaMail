// ======================================================
// DaMail IMAP Client
// Version 4.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

require("dotenv").config();

const { ImapFlow } = require("imapflow");

// ======================================================
// IMAP CLIENT
// ======================================================

const client = new ImapFlow({

    host:

        process.env.IMAP_HOST ||

        "imap.gmail.com",

    port:

        Number(

            process.env.IMAP_PORT

        ) || 993,

    secure:

        process.env.IMAP_SECURE !== "false",

    auth:{

        user:

            process.env.IMAP_USER ||

            process.env.SMTP_USER,

        pass:

            process.env.IMAP_PASS ||

            process.env.SMTP_PASS

    },

    logger:false

});

// ======================================================
// CONNECT
// ======================================================

async function connectIMAP(){

    if(

        client.usable

    ){

        return client;

    }

    await client.connect();

    console.log(

        "✅ IMAP Connected"

    );

    return client;

}

// ======================================================
// DISCONNECT
// ======================================================

async function disconnectIMAP(){

    if(

        client.usable

    ){

        await client.logout();

        console.log(

            "👋 IMAP Disconnected"

        );

    }

}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    client,

    connectIMAP,

    disconnectIMAP

};