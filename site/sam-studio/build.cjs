const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),d='dist/',kit={},images={}
for(const f of fs.readdirSync('AvatarKit'))kit[f]=read('AvatarKit/'+f)
const helpers=kit['resolve.cjs'].split('function resolve')[1].split('module.exports')[0]
fs.writeFileSync(d+'data.js','const files='+JSON.stringify(kit)+',c=JSON.parse(files["catalog.json"]);\nfunction resolve'+helpers)
for(let file of fs.readdirSync(d,{recursive:true}))if(/\.(png|webp|jpg)$/.test(file)){
 let mime=file.split('.').pop().replace('jpg','jpeg')
 images[file.replaceAll('\\','/')]='data:image/'+mime+';base64,'+fs.readFileSync(d+file).toString('base64')
}
let html=read(d+'index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read(d+'style.css').replaceAll('url(lineup.png)','var(--sheet)')+'</style><script>const embedded='+JSON.stringify(images)+';const sheetURL=URL.createObjectURL(new Blob([Uint8Array.from(atob(embedded["lineup.png"].split(",")[1]),c=>c.charCodeAt(0))],{type:"image/png"}));document.documentElement.style.setProperty("--sheet","url("+sheetURL+")")</script>').replace(/<script src="(.*?)"><\/script>/g,(_,f)=>'<script>'+read(d+f).replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('SAM-Studio.html',html)
console.log('Embedded assets',Object.keys(images).length)
