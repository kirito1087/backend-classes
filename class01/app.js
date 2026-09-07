console.log("HELLLOO BACKENDDD");

const fs = require('fs') //fs-->File System(Common Method)
// import fs from 'fs' //New Method

// fs.writeFileSync("index.html","Helloo , I am writting this by Node.js Environment") 
// fs.writeFileSync("index2.html", "Helloooooo, this is written by common js")

////Asynchronous
// console.log("A");

// fs.writeFile("bywritefile.html", "hiiiii",()=>{
//     console.log("Async")
// });

// console.log("B");
// console.log("C");

////Synchronous

// console.log("1");

// fs.writeFileSync("bywritefilesync.html", "hiiiiiiii",()=>{
//     console.log("Sync");
// })

// console.log("2");
// console.log("3");

// fs.appendFileSync("index.html", "Hii, I append this by appendfile");
// fs.appendFile("index2.html", "I append this by Async");
// fs.unlinkSync("index.html")
// fs.unlinkSync("bywritefilesync.html");

// fs.mkdirSync("Creating folder") //create folder
// fs.rmdirSync("Creating folder") // delete folder

fs.writeFile("index.css","hehehe",()=>{
    console.log("HEHEHE")
})