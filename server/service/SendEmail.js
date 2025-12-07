import nodemailer from "nodemailer";
import Keys from "../config/Keys.js";

export const transporter = nodemailer.createTransport({
    port : Keys.EMAIL_PORT,
    host : Keys.EMAIL_HOST,

    auth : {
        user: Keys.EMAIL_USER,
        pass: Keys.EMAIL_PASSWORD
    }
});



// email template with ejs 

// transporter.sendMail({
//     from : Keys.EMAIL_USER,
//     to : "vishalpandey1799@gmail.com",
//     subject : "Test Email",
//     html : "<h1>Hello World</h1>"
// })