import {readFileSync,writeFileSync} from 'node:fs';
const source=file=>readFileSync(file,'utf8');
const embed=file=>{
 const type={webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'}[file.split('.').pop()];
 return 'data:'+type+';base64,'+readFileSync(file).toString('base64')
}
const html=source('index.html')
 .replace(/<link rel="preload".*?>/g,'')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+source('style.css')+'</style>')
 .replace(/<script defer.*?<\/script>/g,'')
 .replace('</body>',()=>'<script>'+source('art.js')+'\n'+source('wave.js')+'\n'+source('app.js')+'</script></body>')
 .replace(/assets\/[\w-]+\.(woff2|svg|webp)/g,embed)
writeFileSync('za-stol.html',html)

writeFileSync('wave.html',html.replace('<body>', '<body data-game="wave">'))
