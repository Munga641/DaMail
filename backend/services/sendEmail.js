// ======================================================
// DaMail Send Email Service
// Version 2.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const crypto =

    require("crypto");

const path =

    require("path");

const User =

    require(

        "../models/User"

    );

const Email =

    require(

        "../models/Email"

    );

const Notification =

    require(

        "../models/Notification"

    );

const {

    sendMail

} = require(

    "../config/mailer"

);

// ======================================================
// CONSTANTS
// ======================================================

const MAILBOX = Object.freeze({

    INBOX:

        "inbox",

    SENT:

        "sent"

});

const STATUS = Object.freeze({

    SENT:

        "sent",

    DELIVERED:

        "delivered",

    FAILED:

        "failed"

});

// ======================================================
// MESSAGE ID
// ======================================================

function generateMessageId(){

    return `<${

        crypto.randomUUID()

    }@damail.co.ke>`;

}

// ======================================================
// THREAD ID
// ======================================================

function generateThreadId(

    threadId,

    messageId

){

    return threadId ||

        messageId;

}

// ======================================================
// NORMALIZE RECIPIENTS
// ======================================================

function normalizeRecipients(

    recipients = []

){

    if(

        !Array.isArray(

            recipients

        )

    ){

        return [];

    }

    return recipients

        .filter(

            recipient =>

                recipient &&

                recipient.email

        )

        .map(

            recipient => ({

                user:

                    recipient.user ||

                    null,

                email:

                    recipient.email

                    .trim()

                    .toLowerCase(),

                name:

                    recipient.name ||

                    ""

            })

        );

}

// ======================================================
// RESOLVE DAMAIL USERS
// ======================================================

async function resolveRecipients(

    recipients = []

){

    const resolved = [];

    for(

        const recipient

        of normalizeRecipients(

            recipients

        )

    ){

        const user =

            await User.findByEmail(

                recipient.email

            );

        resolved.push({

            user,

            recipient:{

                user:

                    user ?

                    user._id :

                    null,

                email:

                    recipient.email,

                name:

                    recipient.name

            }

        });

    }

    return resolved;

}

// ======================================================
// BUILD EMAIL DOCUMENT
// ======================================================

function buildEmail({

    owner,

    sender,

    recipients,

    subject = "",

    body = "",

    htmlBody = "",

    attachments = [],

    labels = [],

    priority = "normal",

    mailbox,

    status,

    messageId,

    threadId,

    inReplyTo = null,

    references = []

}){

    return new Email({

        owner,

        sender,

        to:

            recipients,

        subject,

        body,

        htmlBody,

        attachments,

        labels,

        priority,

        mailbox,

        status,

        messageId,

        threadId:

            generateThreadId(

                threadId,

                messageId

            ),

        inReplyTo,

        references,

        sentAt:

            new Date(),

        receivedAt:

            new Date()

    });

}

// ======================================================
// PART 2
// SMTP DELIVERY
// ======================================================
// ======================================================
// SMTP DELIVERY
// ======================================================

async function deliverSMTP({

    sender,

    recipients = [],

    subject = "",

    body = "",

    htmlBody = "",

    attachments = [],

    messageId,

    inReplyTo = null,

    references = []

}){

    const smtpRecipients =

        normalizeRecipients(

            recipients

        );

    if(

        smtpRecipients.length === 0

    ){

        throw new Error(

            "No valid recipients were provided."

        );

    }

    const result =

        await sendMail({

            from:

                `"${

                    sender.name ||

                    sender.email

                }" <${

                    sender.email

                }>`,
            to:

                smtpRecipients

                    .map(

                        recipient =>

                            recipient.email

                    )

                    .join(", "),

            subject,

            text:

                body,

            html:

                htmlBody ||

                `<pre>${

                    body

                }</pre>`,

            attachments:

                attachments.map(attachment => ({

                    ...attachment,

                    path:

                        String(attachment.path || "").startsWith("/uploads/")

                            ? path.join(

                                __dirname,

                                "..",

                                String(attachment.path).replace(/^\/+/, "")

                            )

                            : attachment.path

                })),

            messageId,

            inReplyTo:

                inReplyTo ||

                undefined,

            references:

                references.length

                    ?

                    references.join(

                        " "

                    )

                    :

                    undefined

        });

    return result;

}

// ======================================================
// DELIVERY STATUS
// ======================================================

function determineDeliveryStatus(

    smtpResult

){

    if(

        !smtpResult

    ){

        return STATUS.FAILED;

    }

    if(

        Array.isArray(

            smtpResult.accepted

        ) &&

        smtpResult.accepted.length > 0

    ){

        return STATUS.DELIVERED;

    }

    return STATUS.SENT;

}

// ======================================================
// VALIDATE SENDER
// ======================================================

function validateSender(

    sender

){

    if(

        !sender ||

        !sender.email

    ){

        throw new Error(

            "Sender email is required."

        );

    }

}

// ======================================================
// VALIDATE RECIPIENTS
// ======================================================

function validateRecipients(

    recipients

){

    const list =

        normalizeRecipients(

            recipients

        );

    if(

        list.length === 0

    ){

        throw new Error(

            "At least one recipient is required."

        );

    }

    return list;

}

// ======================================================
// PART 3
// SAVE SENDER COPY
// SAVE RECIPIENT COPIES
// ======================================================
// ======================================================
// SAVE SENDER COPY
// ======================================================

async function saveSenderCopy({

    owner,

    sender,

    recipients,

    subject,

    body,

    htmlBody,

    attachments = [],

    labels = [],

    priority = "normal",

    messageId,

    threadId,

    inReplyTo = null,

    references = [],

    status = STATUS.SENT

}){

    const email =

        buildEmail({

            owner,

            sender,

            recipients,

            subject,

            body,

            htmlBody,

            attachments,

            labels,

            priority,

            mailbox:

                MAILBOX.SENT,

            status,

            messageId,

            threadId,

            inReplyTo,

            references

        });

    await email.save();

    return email;

}

// ======================================================
// SAVE RECIPIENT COPIES
// ======================================================

async function saveRecipientCopies({

    sender,

    recipients,

    subject,

    body,

    htmlBody,

    attachments = [],

    labels = [],

    priority = "normal",

    messageId,

    threadId,

    inReplyTo = null,

    references = [],

    status = STATUS.DELIVERED

}){

    const resolved =

        await resolveRecipients(

            recipients

        );

    const savedEmails = [];

    for(

        const item

        of resolved

    ){

        if(

            !item.user

        ){

            continue;

        }
        
        const email =
        
            buildEmail({
                
                owner:
                
                    item.user._id,
                    
                sender,
                
                recipients:
                
                    [ item.recipient ],
                    
                subject,
                
                body,
                
                htmlBody,
                
                attachments,
                
                labels,
                
                priority,
                
                mailbox:
                
                    MAILBOX.INBOX,
                    
                status,
                
                messageId,
                
                threadId,
                
                inReplyTo,
                
                references
            
            });
            
        console.log({
            
            owner:
            
                item.user?._id,
                
            recipient:
            
                item.recipient.email,
                
            messageId
        });
        
        await email.save();
        
        savedEmails.push(
            
            email
        
        );
    
    }

    return savedEmails;
    
    }

// ======================================================
// PART 4
// NOTIFICATIONS
// ======================================================
// ======================================================
// CREATE SENDER NOTIFICATION
// ======================================================

async function notifySender({

    owner,

    subject

}){

    return await Notification.create({

        user:

            owner,

        type:

            "email",

        title:

            "Email Sent",

        message:

            `"${

                subject ||

                "(No Subject)"

            }" was sent successfully.`,

        isRead:

            false

    });

}

// ======================================================
// CREATE RECIPIENT NOTIFICATIONS
// ======================================================

async function notifyRecipients({

    sender,

    recipients,

    subject

}){

    const resolved =

        await resolveRecipients(

            recipients

        );

    const notifications = [];

    for(

        const item

        of resolved

    ){

        if(

            !item.user

        ){

            continue;

        }

        const notification =

            await Notification.create({

                user:

                    item.user._id,

                type:

                    "email",

                title:

                    "New Email",

                message:

                    `${

                        sender.name ||

                        sender.email

                    } sent you "${

                        subject ||

                        "(No Subject)"

                    }".`,

                isRead:

                    false

            });

        notifications.push(

            notification

        );

    }

    return notifications;

}

// ======================================================
// SEND ALL NOTIFICATIONS
// ======================================================

async function createNotifications({

    owner,

    sender,

    recipients,

    subject

}){

    await Promise.all([

        notifySender({

            owner,

            subject

        }),

        notifyRecipients({

            sender,

            recipients,

            subject

        })

    ]);

}

// ======================================================
// PART 5
// MAIN SEND EMAIL WORKFLOW
// ======================================================
// ======================================================
// SEND EMAIL
// ======================================================

async function sendEmail({

    owner,

    sender,

    recipients = [],

    subject = "",

    body = "",

    htmlBody = "",

    attachments = [],

    labels = [],

    priority = "normal",

    threadId = null,

    inReplyTo = null,

    references = []

}){

    //--------------------------------------------------
    // Validation
    //--------------------------------------------------

    validateSender(

        sender

    );

    recipients =

        validateRecipients(

            recipients

        );

    //--------------------------------------------------
    // IDs
    //--------------------------------------------------

    const messageId =

        generateMessageId();

    threadId =

        generateThreadId(

            threadId,

            messageId

        );

    //--------------------------------------------------
    // SMTP
    //--------------------------------------------------

    const smtpResult =

        await deliverSMTP({

            sender,

            recipients,

            subject,

            body,

            htmlBody,

            attachments,

            messageId,

            inReplyTo,

            references

        });

    //--------------------------------------------------
    // Delivery Status
    //--------------------------------------------------

    const status =

        determineDeliveryStatus(

            smtpResult

        );

    //--------------------------------------------------
    // Save Sender Copy
    //--------------------------------------------------

    const senderCopy =
    
        await saveSenderCopy({
            
            owner,
            
            sender,
            
            recipients,
            
            subject,
            
            body,
            
            htmlBody,
            
            attachments,
            
            labels,
            
            priority,
            
            messageId,
            
            threadId,
            
            inReplyTo,
            
            references,
            
            status
        
        });
        
    console.log(
        
        "Sender copy saved:",
        
        senderCopy._id
    
    );

    //--------------------------------------------------
    // Save Recipient Copies
    //--------------------------------------------------

    console.log(
        
        "Recipients before save:",
        
        recipients
    
    );
    
    const recipientCopies =
    
        await saveRecipientCopies({
            
            sender,
            
            recipients,
            
            subject,
            
            body,
            
            htmlBody,
            
            attachments,
            
            labels,
            
            priority,
            
            messageId,
            
            threadId,
            
            inReplyTo,
            
            references,
            
            status
        
        });

    //--------------------------------------------------
    // Notifications
    //--------------------------------------------------

    await createNotifications({

        owner,

        sender,

        recipients,

        subject

    });

    //--------------------------------------------------
    // Result
    //--------------------------------------------------

    return {

        success:true,

        status,

        smtp:smtpResult,

        senderCopy,

        recipientCopies,

        messageId,

        threadId

    };

}

// ======================================================
// PART 6
// BULK EMAIL
// ======================================================
// ======================================================
// MODULE EXPORTS
// ======================================================

module.exports = {

    sendEmail

};

// ======================================================
// END OF FILE
// ======================================================

