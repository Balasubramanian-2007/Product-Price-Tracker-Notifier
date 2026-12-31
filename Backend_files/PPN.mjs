import dotenv from 'dotenv'
dotenv.config();

import express from 'express'
import cors from 'cors'
import axios from 'axios'
import cron from 'node-cron'
import nodemailer from 'nodemailer'
import pkg from 'pg'
import bcrypt from 'bcrypt'

const web = express();
const PORT = process.env.PORT || 3000;
web.use(express.json());
web.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173", 
  credentials: true
}));

// const {Pool}=pkg;
// const pool=new Pool({
//     user:"postgres",
//     host:"localhost",
//     database:"ProductPriceNotifier",
//     password:process.env.DB_PASSWORD,
//     port:5432,
// })
const { Pool } = pkg;
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

 // To handle JSON data from React  
 // Allow requests from React frontend

cron.schedule('*/10 * * * *',async()=>{   // for actual process (check between 12 hours) but for testing i want to change it to 10 mins or less format
    console.log("checking price details");
    const apikey=process.env.Zenrows_API_KEY;
    const date=new Date();
    
    
    const checking_time=await pool.query(`SELECT user_id,product_url,old_price,product_name FROM notificationTable`);

    for(const i of checking_time.rows){
        const url=i.product_url;
        try{
            const response = await axios({
            url: 'https://api.zenrows.com/v1/',
            method: 'GET',
            params: {
                url:url,
                apikey: apikey,
                autoparse: 'true',
                js_render:'true',
                premium_proxy:'true'},
            });

            const data=response.data;
            const newPrice=parseInt(data.price);
            
            const messageToSent=`❗️${i.product_name}\n Product link to Buy :${i.product_url} \n Old Price :${i.old_price}\n🚨NEW PRICE :${newPrice}\nThanks for using our Site❗️`;
            const userMailidFromDatabase= await pool.query("SELECT email_id FROM userTable WHERE user_id=$1",[i.user_id]);

            const senderEmail=userMailidFromDatabase.rows[0].email_id; // wna to fill this part using sender mailID form database 

            if(newPrice<parseInt(i.old_price)){
                await pool.query(`UPDATE notificationTable SET old_price=$1,datex=$2 WHERE user_id=$3 AND product_url=$4`,[newPrice,date,i.user_id,i.product_url]);
                const transporter=nodemailer.createTransport({
                    service:'gmail',
                    auth:{
                        user:process.env.USER_EMAIL,
                        pass:process.env.EMAIL_PASSWORD
                    }
                });

                const mailOptions={
                    from:process.env.USER_EMAIL,
                    to:senderEmail,
                    subject:"📢 Price Dropped (Alert) !🚨",
                    text:messageToSent
                };
                transporter.sendMail(mailOptions,(error,info)=>{
                if(error){
                    console.error(error);
                }
                else{
                    console.log("mail sent");
                }
            })
            }
        }
        catch(err){
            console.log("There is a error in schedular code ... Error in schedular !");
        }
    }
});

web.get("/health", (req, res) => res.send("OK"));

web.post("/register",async(req,res)=>{
    const{name,userId,email,password}=req.body;
    const saltRounds=10;
    
    try{
        const hashed=await bcrypt.hash(password,saltRounds);
        await pool.query(`INSERT INTO userTable(user_id,name,email_id,password) VALUES($1,$2,$3,$4)`,[userId,name,email,hashed]);
        return res.json({"UserData":
            {name:name,id:userId,email:email}
        });
    }
    catch(err){
        if (err.code == '23505') {
            return res.status(409).json({ InvalidReq: "UserID already exists ! Please enter any other User ID" });
        }
        return res.status(400).json({ errMsg: "Some fields are invalid !" });
    }
})

web.post("/login",async(req,res)=>{
    const {userId,password}=req.body;  //the names should be modified based on the frontend ;
    
    try{
        const check=await pool.query(`SELECT password FROM userTable WHERE user_id=$1`,[userId]);
        if(check.rows.length === 0){
            console.log("DB Fucked !");
            return res.json({register:"There is no account seems like this ! First register(signup) and then login"});
        }
        const hashedPasswordFromDB = check.rows[0].password;
        const isMatch = await bcrypt.compare(password, hashedPasswordFromDB);
        if(isMatch){
            return res.json({status:"success",code:"accepted"});
        }
        else {
            return res.status(401).json({ status: "error", message: "Invalid password" });
        }
    }
    catch(err){
        if (check.rows.length === 0) {
            return res.status(404).json({ register: "There is no account seems like this ! First register(signup) and then login" });
        }
    }
})

web.post("/home-search",async(req,res)=>{
    console.log("Received data from frontend:",req.body)
    const userURL=req.body.url;             //this may be changed according to frontend 
    console.log("Extracted userURL:", userURL);
    const apikey = process.env.Zenrows_API_KEY;

    await fetchProductDetails();
    async function fetchProductDetails(){
    try {
        console.log("entered");
        const response = await axios({
            url: 'https://api.zenrows.com/v1/',
            method: 'GET',
            params:{
                url: userURL,
                apikey: apikey,
                autoparse: 'true',
                js_render:'true',
                premium_proxy:'true'
            },
        });

        const data=response.data;
        const title=data.title;
        const photo=data.images;
        const category=data.category;
        const description=data.description;
        const availablity=data.out_of_stock;// is the out of stock is false means the product is available as it is the common one in all products so i used that variable instead of "availablity"
        const current_price=data.price;
        
        return res.json({Title:title,Image:photo,Category:category,Des:description,Status:availablity,Price:current_price});
    }
    catch(err){
        console.log("Can't fetch data from zenrows server !");
        console.error(err);
        return res.status(500).json({ error: "Failed to fetch product details" });
    }
}
})

web.post("/notify", async (req, res) => {
    try {
        const userURL = req.body.url;
        const Mail = req.body.email;

        const useridForMail = await pool.query(`SELECT user_id FROM userTable WHERE email_id=$1`, [Mail]);
        if (useridForMail.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        const useridForMailx = useridForMail.rows[0].user_id;
        const { Title, Price } = req.body;
        const numericPrice = parseInt(String(Price).replace(/[^\d]/g, ""), 10);
        const date = new Date();

        await pool.query(
            `INSERT INTO notificationTable(user_id,product_name,product_url,old_price,datex) VALUES($1,$2,$3,$4,$5)`,
            [useridForMailx, Title, userURL, numericPrice, date]
        );
        return res.json({ message: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to save notification" });
    }
});

web.listen(PORT,()=>{
    console.log(`WEB is working on port ${PORT}`);
});
