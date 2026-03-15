const express = require("express")
const multer = require("multer")
const fs = require("fs")
const ffmpeg = require("fluent-ffmpeg")

ffmpeg.setFfmpegPath("./ffmpeg.exe")

const app = express()

app.use(express.json())
app.use(express.static("public"))
app.use("/videos", express.static("uploads"))
app.use("/thumbs", express.static("thumbnails"))

function loadDB(){
 return JSON.parse(fs.readFileSync("data.json"))
}

function saveDB(data){
 fs.writeFileSync("data.json",JSON.stringify(data,null,2))
}

const storage = multer.diskStorage({
 destination:(req,file,cb)=>{
  cb(null,"uploads/")
 },
 filename:(req,file,cb)=>{
  cb(null,Date.now()+"-"+file.originalname)
 }
})

const upload = multer({storage})

app.post("/upload",upload.single("video"),(req,res)=>{

 let db=loadDB()

 const title=req.body.title
 const file=req.file.filename
 const thumb=file+".png"

 ffmpeg(`uploads/${file}`)
 .screenshots({
  timestamps:["1"],
  filename:thumb,
  folder:"thumbnails",
  size:"320x180"
 })

 db.videos.push({
  id:Date.now(),
  title,
  file,
  thumb,
  likes:0,
  views:0,
  comments:[]
 })

 saveDB(db)

 res.send("ok")

})

app.get("/videos",(req,res)=>{
 res.json(loadDB().videos)
})

app.get("/video/:id",(req,res)=>{

 let db=loadDB()

 const video=db.videos.find(v=>v.id==req.params.id)

 video.views++

 saveDB(db)

 res.json(video)

})

app.post("/like/:id",(req,res)=>{

 let db=loadDB()

 const video=db.videos.find(v=>v.id==req.params.id)

 video.likes++

 saveDB(db)

 res.json(video)

})

app.post("/comment/:id",(req,res)=>{

 let db=loadDB()

 const video=db.videos.find(v=>v.id==req.params.id)

 video.comments.push({
  text:req.body.text
 })

 saveDB(db)

 res.json(video)

})

app.listen(process.env.PORT || 3000,()=>{
 console.log("S@tWatch rodando")
})