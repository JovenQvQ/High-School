const esbuild=require('esbuild'),fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
const bundle=esbuild.buildSync({entryPoints:['src/app.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,nodePaths:(process.env.NODE_PATH||'').split(':').filter(Boolean)})
const notices=[['Three.js','Three-LICENSE'],['mp4-muxer','MP4-LICENSE'],['Ma Shan Zheng','OFL']]
 .map(([label,name])=>label+'\n'+read('assets/'+name+'.txt')).join('\n')
 .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const html=read('src/page.html').replace('STYLES',read('src/style.css')).replace('NOTICES',notices).replace('TITLEFONT',b64('assets/title.woff2')).replace('WALKAAC',b64('assets/student.aac')).replace('MUSICAAC',b64('assets/theme.aac')).replace('BUNDLE',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync('index.html',html)
