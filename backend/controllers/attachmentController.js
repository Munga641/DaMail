// ======================================================
// DaMail Attachment Controller
// Version 1.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

const path = require("path");
const fs = require("fs");

//------------------------------------------------------
// Upload Attachment
//------------------------------------------------------

async function uploadAttachment(

    req,

    res

){

    try{

        if(

            !req.file

        ){

            return res.status(400).json({

                success:false,

                message:"No file uploaded."

            });

        }

        return res.status(201).json({

            success:true,

            message:"Attachment uploaded successfully.",

            attachment:{

                filename:

                    req.file.filename,

                originalName:

                    req.file.originalname,

                mimeType:

                    req.file.mimetype,

                size:

                    req.file.size,

                path:

                    "/uploads/" +

                    req.file.filename

            }

        });

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

}

//------------------------------------------------------
// Download Attachment
//------------------------------------------------------

async function downloadAttachment(

    req,

    res

){

    try{

        const filePath =

            path.join(

                __dirname,

                "..",

                "uploads",

                req.params.filename

            );

        if(

            !fs.existsSync(

                filePath

            )

        ){

            return res.status(404).json({

                success:false,

                message:"Attachment not found."

            });

        }

        return res.download(

            filePath

        );

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

}

//------------------------------------------------------
// Delete Attachment
//------------------------------------------------------

async function deleteAttachment(

    req,

    res

){

    try{

        const filePath =

            path.join(

                __dirname,

                "..",

                "uploads",

                req.params.filename

            );

        if(

            !fs.existsSync(

                filePath

            )

        ){

            return res.status(404).json({

                success:false,

                message:"Attachment not found."

            });

        }

        fs.unlinkSync(

            filePath

        );

        return res.status(200).json({

            success:true,

            message:"Attachment deleted successfully."

        });

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

}

module.exports = {

    uploadAttachment,

    downloadAttachment,

    deleteAttachment

};