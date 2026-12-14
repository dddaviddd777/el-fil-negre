import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const files=readdirSync('dist')
const read=file=>readFileSync('dist/'+file,'utf8')
function data(file){
 const mime=file.endsWith('.jpg')?'image/jpeg':file.endsWith('.woff2')?'font/woff2':'image/png'
 return 'data:'+mime+';base64,'+readFileSync('dist/'+file).toString('base64')
}
const images=Object.fromEntries(files.filter(f=>f.endsWith('.jpg')).map(f=>[f,data(f)]))
const css=read('style.css').replace(/url\(([^)]+\.woff2)\)/g,(_,s)=>'url('+data(s)+')')
const script='window.embedded='+JSON.stringify(images)+';'+read('game.js').replaceAll('</script','<\\/script')
const page=read('index.html').replace('<link rel="manifest" href="app.webmanifest">','')
 .replaceAll('href="icon192.png"','href="'+data('icon192.png')+'"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="game.js"></script>',()=>'<script>'+script+'</script>')
 .replace('</body>',()=>'<template id="llicencies">'+read('licenses.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>')
writeFileSync('El-fil-negre.html',page)
