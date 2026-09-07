// let os = require('os') //os--> operating system
// console.log(os.totalmem()/1024/1024/1024); //totalRam
// console.log(os.freemem()/1024/1024/1024); 
// console.log(os.cpus());
// console.log(os.arch());
// console.log(os.uptime()/3600);

// //Web Server 

// let http = require("http")

// let server = http.createServer((req, res)=>{
//     // res.end("Heeelllllooooo")
//     if(req.url=='/'){
//     res.end("Hello")
// }
// else if(req.url=='/about'){
//     res.end("About")
// }
// })
// server.listen(3000, ()=>{
//     console.log("server runningggg")
// })


//Creating server using Express

let express = require('express')
let app = express()

// app.use((req, res, next)=>{
//     console.log("I am security guard...")
//     next()
// })
// app.use((req, res, next)=>{
//     console.log("I am more strong security guard...")
// })

app.get('/',(req, res)=>{
    res.send("Heelloooo Serverr by gett.....")
})
// app.get('/about',(req, res)=>{
//     res.send("Heelloooo Serverr aboutt.....")
// })
app.post('/',(req, res)=>{
    res.send("Heelloooo Serverr by posttt.....")
})
app.listen(3000, ()=>{
    console.log("server runningggg")
})