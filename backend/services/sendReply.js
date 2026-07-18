// ======================================================
// DaMail Reply Service
// Version 3.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const mongoose =

    require("mongoose");

const Email =

    require(

        "../models/Email"

    );

const {

    sendEmail

} = require(

    "./sendEmail"

);

// ======================================================
// SEND REPLY
// ======================================================

async function sendReply(

    parentId,

    replyText,

    owner = null

){

    //--------------------------------------------------
    // Validate Parent ID
    //--------------------------------------------------

    if(

        !mongoose.Types.ObjectId.isValid(

            parentId

        )

    ){

        throw new Error(

            "Invalid parent email ID."

        );

    }

    //--------------------------------------------------
    // Validate Reply
    //--------------------------------------------------

    if(

        !replyText ||

        !replyText.trim()

    ){

        throw new Error(

            "Reply message cannot be empty."

        );

    }

    //--------------------------------------------------
    // Find Parent Email
    //--------------------------------------------------

    const parentEmail =

        await Email.findById(

            parentId

        );

    if(

        !parentEmail

    ){

        throw new Error(

            "Parent email not found."

        );

    }

    //--------------------------------------------------
    // Determine Owner
    //--------------------------------------------------

    owner =

        owner ||

        parentEmail.owner;

    //--------------------------------------------------
    // Build Subject
    //--------------------------------------------------

    let subject =

        parentEmail.subject ||

        "(No Subject)";

    if(

        !subject.toLowerCase().startsWith(

            "re:"

        )

    ){

        subject =

            `Re: ${subject}`;

    }

    //--------------------------------------------------
    // Build References
    //--------------------------------------------------

    const references = [

        ...(parentEmail.references || [])

    ];

    if(

        parentEmail.messageId &&

        !references.includes(

            parentEmail.messageId

        )

    ){

        references.push(

            parentEmail.messageId

        );

    }

    //--------------------------------------------------
    // Thread
    //--------------------------------------------------

    const threadId =

        parentEmail.threadId ||

        parentEmail.messageId;
        //--------------------------------------------------
    // Send Reply
    //--------------------------------------------------

    return await sendEmail({

        owner,

        sender:{

            user:

                parentEmail.owner,

            email:

                process.env.SMTP_USER,

            name:

                "DaMail"

        },

        recipients:

            parentEmail.mailbox === "sent"
        
                 ? parentEmail.to
            
                    : [
                
                         {
                    
                            user:
                    
                                parentEmail.sender.user ||
                        
                                null,
                        
                            email:
                    
                                 parentEmail.sender.email,
                        
                            name:
                    
                                parentEmail.sender.name ||
                        
                                ""

                 }

            ],

        subject,

        body:

            replyText.trim(),

        htmlBody:

            `<p>${

                replyText.trim()

            }</p>`,

        attachments:[],

        labels:[],

        priority:

            parentEmail.priority ||

            "normal",

        threadId,

        inReplyTo:

            parentEmail.messageId,

        references

    });

}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    sendReply

};

// ======================================================
// END OF FILE
// ======================================================