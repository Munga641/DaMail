// ======================================================
// DaMail Upload Middleware
// Version 1.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const multer = require("multer");
const path = require("path");
const fs = require("fs");

//------------------------------------------------------
// Ensure Upload Folder Exists
//------------------------------------------------------

const uploadDirectory = path.join(

    __dirname,

    "..",

    "uploads"

);

if(

    !fs.existsSync(

        uploadDirectory

    )

){

    fs.mkdirSync(

        uploadDirectory,

        {

            recursive:true

        }

    );

}

//------------------------------------------------------
// Storage
//------------------------------------------------------

const storage = multer.diskStorage({

    destination(

        req,

        file,

        callback

    ){

        callback(

            null,

            uploadDirectory

        );

    },

    filename(

        req,

        file,

        callback

    ){

        const uniqueName =

            Date.now() +

            "-" +

            Math.round(

                Math.random() * 1E9

            ) +

            path.extname(

                file.originalname

            );

        callback(

            null,

            uniqueName

        );

    }

});

//------------------------------------------------------
// Allowed File Types
//------------------------------------------------------

const allowedTypes = [

    "image/jpeg",

    "image/png",

    "image/gif",

    "image/webp",

    "application/pdf",

    "application/msword",

    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    "application/vnd.ms-excel",

    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

    "text/plain",

    "application/zip"

];

//------------------------------------------------------
// File Filter
//------------------------------------------------------

function fileFilter(

    req,

    file,

    callback

){

    if(

        allowedTypes.includes(

            file.mimetype

        )

    ){

        return callback(

            null,

            true

        );

    }

    callback(

        new Error(

            "Unsupported file type."

        )

    );

}

//------------------------------------------------------
// Upload Middleware
//------------------------------------------------------

const upload = multer({

    storage,

    fileFilter,

    limits:{

        fileSize:

            25 * 1024 * 1024

    }

});

module.exports = upload;