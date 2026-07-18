// ======================================================
// DaMail Search Service
// Version 1.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const Email = require("../models/Email");

async function searchEmails({

    owner,

    query = "",

    mailbox = null,

    page = 1,

    limit = 20,

    sort = "newest"

}){

    console.log({

        owner,

        query,

        queryType:

            typeof query,

        mailbox,

        page,

        limit,

        sort

    });

    query =

        String(

            query ??

            ""

        ).trim();

    const filter = {

        owner

    };

    if(

        mailbox

    ){

        filter.mailbox = mailbox;

    }

    if(

        query

    ){

        filter.$or = [

            {

                subject: {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                body: {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                htmlBody: {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                "sender.email": {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                "sender.name": {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                "to.email": {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                "to.name": {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                messageId: {

                    $regex: query,

                    $options: "i"

                }

            },

            {

                threadId: {

                    $regex: query,

                    $options: "i"

                }

            }

        ];

    }

    const total =

        await Email.countDocuments(

            filter

        );

    const emails =

        await Email.find(

            filter

        )

        .sort(

            sort === "oldest"

            ? {

                receivedAt: 1

            }

            : {

                receivedAt: -1

            }

        )

        .skip(

            (page - 1) * limit

        )

        .limit(

            limit

        );

    return {

        success: true,

        total,

        page,

        pages:

            Math.ceil(

                total / limit

            ),

        emails

    };

}

module.exports = {

    searchEmails

};