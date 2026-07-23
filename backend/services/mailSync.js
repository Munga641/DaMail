// ======================================================
// DaMail Mail Synchronization Service
// Version 3.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const {

    ImapFlow

} = require(

    "imapflow"

);

const {

    simpleParser

} = require(

    "mailparser"

);

const Email =

    require(

        "../models/Email"

    );

const User =

    require(

        "../models/User"

    );

// ======================================================
// IMAP FLAGS
// ======================================================

let activeSync = null;

function hasFlag(

    message,

    flag

){

    if(

        !message ||

        !message.flags

    ){

        return false;

    }

    if(

        message.flags instanceof Set

    ){

        return message.flags.has(

            flag

        );

    }

    if(

        Array.isArray(

            message.flags

        )

    ){

        return message.flags.includes(

            flag

        );

    }

    return false;

}

// ======================================================
// CREATE IMAP CLIENT
// ======================================================

function createClient(){

    return new ImapFlow({

        host:

            process.env.IMAP_HOST ||

            "imap.gmail.com",

        port:

            Number(

                process.env.IMAP_PORT ||

                993

            ),

        secure:

            process.env.IMAP_SECURE !==

            "false",

        auth:{

            user:

                process.env.IMAP_USER ||

                process.env.SMTP_USER,

            pass:

                process.env.IMAP_PASS ||

                process.env.SMTP_PASS

        },

        connectionTimeout:

            120000,

        greetingTimeout:

            60000,

        socketTimeout:

            600000

    });

}

// ======================================================
// SYNCHRONIZE INBOX
// ======================================================

async function syncInboxInternal(

    ownerOverride = null

){

    let client = null;

    let mailboxLock = null;

    let synchronized = 0;

    try{

        //--------------------------------------------------
        // Connect
        //--------------------------------------------------

        client =

            createClient();

        client.on(

            "error",

            error => {

                console.error(

                    "IMAP Error:",

                    error.message

                );

            }

        );

        console.log(

            "Connecting to IMAP..."

        );

        await client.connect();

        console.log(

            "IMAP Connected."

        );

        //--------------------------------------------------
        // Lock Inbox
        //--------------------------------------------------

        mailboxLock =

            await client.getMailboxLock(

                "INBOX"

            );

        console.log(

            "Inbox locked."

        );

        //--------------------------------------------------
        // Synchronization Owner
        //--------------------------------------------------

        const owner =

            ownerOverride ||

            await User.findOne({

                email:

                    (

                        process.env.IMAP_USER ||

                        process.env.SMTP_USER

                    )

                    .toLowerCase()

            });

        if (!owner) {  
            
            console.log(                
                "Synchronization skipped. No linked DaMail account."
            );

        }
        

                //--------------------------------------------------
        // Fetch Message UIDs
        //--------------------------------------------------

        const uids =

            await client.search({});

        if(

            !uids.length

        ){

            console.log(

                "No emails found."

            );

            return {

                synchronized:0

            };

        }

        //--------------------------------------------------
        // Fetch Latest Messages
        //--------------------------------------------------

        const latestUIDs =

            uids.slice(-50);

        const messages =

            client.fetch(

                latestUIDs,

                {

                    uid:true,

                    envelope:true,

                    flags:true,

                    source:true

                }

            );

        //--------------------------------------------------
        // Process Messages
        //--------------------------------------------------

        for await(

            const message

            of messages

        ){

            try{

                const parsed =

                    await simpleParser(

                        message.source

                    );

                //------------------------------------------
                // Message ID
                //------------------------------------------

                const messageId =

                    parsed.messageId ||

                    null;

                if(

                    !messageId

                ){

                    console.log(

                        "Skipped message without Message-ID."

                    );

                    continue;

                }

                //------------------------------------------
                // Duplicate Check
                //------------------------------------------

                const exists =

                    await Email.exists({

                        owner:

                            owner._id,

                        messageId

                    });

                if(

                    exists

                ){

                    continue;

                }

                //------------------------------------------
                // Sender
                //------------------------------------------

                const sender = {

                    user:null,

                    email:

                        (

                            parsed.from?.value?.[0]?.address ||

                            message.envelope?.from?.[0]?.address ||

                            "unknown@unknown.com"

                        )

                        .toLowerCase(),

                    name:

                        parsed.from?.value?.[0]?.name ||

                        ""

                };

                //------------------------------------------
                // Recipients
                //------------------------------------------

                const recipients = [];

                for(

                    const recipient

                    of (

                        parsed.to?.value ||

                        []

                    )

                ){

                    recipients.push({

                        user:null,

                        email:

                            recipient.address

                            .toLowerCase(),

                        name:

                            recipient.name ||

                            ""

                    });

                }

                //------------------------------------------
                // Subject
                //------------------------------------------

                const subject =

                    parsed.subject ||

                    "(No Subject)";
                                    //------------------------------------------
                // Threading
                //------------------------------------------

                const inReplyTo =

                    parsed.inReplyTo ||

                    null;

                const references =

                    parsed.references

                    ? Array.isArray(

                        parsed.references

                    )

                        ? parsed.references

                        : [

                            parsed.references

                        ]

                    : [];

                const threadId =

                    references[0] ||

                    inReplyTo ||

                    messageId;

                let threadPosition = 0;

                if(

                    threadId !==

                    messageId

                ){

                    threadPosition =

                        await Email.countDocuments({

                            owner:

                                owner._id,

                            threadId

                        });

                }

                //------------------------------------------
                // Body
                //------------------------------------------

                let body = "";

                if(

                    parsed.text &&

                    parsed.text.trim()

                ){

                    body =

                        parsed.text.trim();

                }

                else if(

                    parsed.html

                ){

                    body =

                        parsed.html

                        .replace(

                            /<[^>]*>/g,

                            ""

                        )

                        .trim();

                }

                //------------------------------------------
                // HTML Body
                //------------------------------------------

                const htmlBody =

                    parsed.html ||

                    "";

                //------------------------------------------
                // Snippet
                //------------------------------------------

                const snippet =

                    body

                    .replace(

                        /\s+/g,

                        " "

                    )

                    .trim()

                    .substring(

                        0,

                        180

                    );

                //------------------------------------------
                // Attachments
                //------------------------------------------

                const attachments =

                    (parsed.attachments || [])

                    .map(file => ({

                        filename:

                            file.filename ||

                            "attachment",

                        originalName:

                            file.filename ||

                            "attachment",

                        mimeType:

                            file.contentType ||

                            "application/octet-stream",

                        size:

                            file.size ||

                            0,

                        path:""

                    }));

                //------------------------------------------
                // Labels
                //------------------------------------------

                const labels = [];

                if(

                    hasFlag(

                        message,

                        "\\Flagged"

                    )

                ){

                    labels.push(

                        "starred"

                    );

                }

                if(

                    hasFlag(

                        message,

                        "\\Answered"

                    )

                ){

                    labels.push(

                        "answered"

                    );

                }

                //------------------------------------------
                // Spam Detection
                //------------------------------------------

                const spamWords = [

                    "casino",

                    "winner",

                    "lottery",

                    "viagra",

                    "claim prize",

                    "free money"

                ];

                const isSpam =

                    spamWords.some(

                        word =>

                            subject

                            .toLowerCase()

                            .includes(

                                word

                            )

                    );
                                    //------------------------------------------
                // Build Email
                //------------------------------------------

                const email =

                    new Email({

                        owner:

                            owner._id,

                        sender,

                        to:

                            recipients,

                        subject,

                        body,

                        htmlBody,

                        snippet,

                        mailbox:

                            isSpam ?

                            "spam" :

                            "inbox",

                        status:

                            "delivered",

                        messageId,

                        threadId,

                        threadPosition,

                        inReplyTo,

                        references,

                        labels,

                        attachments,

                        priority:

                            "normal",

                        isRead:

                            hasFlag(

                                message,

                                "\\Seen"

                            ),

                        isStarred:

                            hasFlag(

                                message,

                                "\\Flagged"

                            ),

                        isImportant:

                            hasFlag(

                                message,

                                "\\Flagged"

                            ),

                        isDeleted:

                            false,

                        isSpam,

                        isArchived:

                            false,

                        receivedAt:

                            parsed.date ||

                            new Date(),

                        imapUid:

                            message.uid

                    });

                //------------------------------------------
                // Save Email
                //------------------------------------------

                await email.save();

                synchronized++;

                console.log(

                    `Synced ${

                        synchronized

                    }: ${

                        subject

                    }`

                );

            }

            catch(error){

                if(

                    error.code ===

                    11000

                ){

                    console.log(

                        "Duplicate email skipped."

                    );

                }

                else{

                    console.error(

                        "Email processing failed:",

                        error.message

                    );

                }

            }

        }
                //--------------------------------------------------
        // End Processing
        //--------------------------------------------------

        console.log(

            `Synchronization completed. ${

                synchronized

            } new email(s) imported.`

        );

        return {

            synchronized

        };

    }

    catch(error){

        console.error(

            "Mail synchronization failed."

        );

        console.error(

            error.message

        );

        throw error;

    }

    finally{

        //--------------------------------------------------
        // Release Mailbox Lock
        //--------------------------------------------------

        try{

            if(

                mailboxLock

            ){

                await mailboxLock.release();

                console.log(

                    "Mailbox unlocked."

                );

            }

        }

        catch(error){

            console.error(

                "Failed to release mailbox lock.",

                error.message

            );

        }

        //--------------------------------------------------
        // Disconnect
        //--------------------------------------------------

        try{

            if(

                client &&

                !client.closed

            ){

                await client.logout();

                console.log(

                    "Disconnected from IMAP."

                );

            }

        }

        catch(error){

            console.error(

                "Failed to disconnect IMAP.",

                error.message

            );

        }

    }

}

async function syncInbox(

    ownerOverride = null

){

    if(

        activeSync

    ){

        console.warn(

            "Mail synchronization already in progress; reusing the active operation."

        );

        return activeSync;

    }

    activeSync =

        syncInboxInternal(

            ownerOverride

        );

    try{

        return await activeSync;

    }

    finally{

        activeSync = null;

    }

}

// ======================================================
// SYNCHRONIZE ALL MAILBOXES
// ======================================================

async function syncMailboxes(){

    return await syncInbox();

}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    syncInbox,

    syncMailboxes

};

// ======================================================
// MANUAL EXECUTION
// ======================================================

if(

    require.main === module

){

    syncInbox()

        .then(() => {

            console.log(

                "Mail synchronization finished."

            );

        })

        .catch(error => {

            console.error(

                "Fatal synchronization error."

            );

            console.error(

                error

            );

            process.exit(

                1

            );

        });

}

// ======================================================
// END OF FILE
// ======================================================
