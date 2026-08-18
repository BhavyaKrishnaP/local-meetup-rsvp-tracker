const bcrypt = require("bcryptjs");
const db = require("./config/db");
require("dotenv").config();

const users = [
    {
        name: "Anu",
        email: "anu@example.com",
        password: "Anu@1234",
    },
    {
        name: "Ram",
        email: "ram@example.com",
        password: "Ram@1234",
    },
    {
        name: "Mini",
        email: "mini@example.com",
        password: "Mini@1234",
    },
    {
        name: "Sam",
        email: "sam@example.com",
        password: "Sam@1234",
    },
];

async function seedUsers() {
    try{
        console.log("Starting user seed..");
        for(const user of users){
            const [existingUsers] = await db.execute("SELECT id FROM users WHERE email = ?", [user.email]);

            if(existingUsers.length > 0){
                console.log(`User already exists: ${user.email}`);
                continue;
            }

            const passwordHash = await bcrypt.hash(user.password, 10)

            await db.execute(`INSERT INTO users(name, email, password_hash) VALUES (?, ?, ?)`, [user.name, user.email, passwordHash]);
            console.log(`Created user: ${user.name}`);           
        }
        console.log("User seed completed successfully");       
    }catch(error){
        console.error("User seed failed:", error);
        process.exitCode = 1;
    }finally{
        await db.end();
    }
}
seedUsers();