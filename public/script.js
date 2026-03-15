let allVideos=[]

async function loadVideos(){

let res=await fetch("/videos")
allVideos=await res.json()

render(allVideos)

}

function render(videos){

let container=document.getElementById("videos")

container.innerHTML=""

videos.forEach(v=>{

let div=document.createElement("div")

div.className="card"

div.innerHTML=`
<img class="thumb" src="/thumbs/${v.thumb}">
<div class="title">${v.title}</div>
`

div.onclick=()=>{
location="/video.html?id="+v.id
}

container.appendChild(div)

})

}

document.getElementById("search").oninput=(e)=>{

let text=e.target.value.toLowerCase()

let filtered=allVideos.filter(v=>v.title.toLowerCase().includes(text))

render(filtered)

}

loadVideos()