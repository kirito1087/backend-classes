let express = require('express')

let app = express()
app.get('/',(req, res)=>{
    res.send("hello")
})
app.get('/new/:id',(req, res)=>{
    //let id = req.params.id
    let {id} = req.params
    //console.log(req.params, "hiii");
    res.send(id)
})

app.get("/search",(req, res)=>{
    console.log(req.query,"hhehe");
    res.send("hhheee")
})

app.post('/',(req, res)=>{
    res.send("Heelloooo")
})

app.listen(3000, ()=>{
    console.log("serverr.....")
})