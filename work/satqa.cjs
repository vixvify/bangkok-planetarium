const {chromium}=require('C:/Users/vixvifyv/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({offline:true,viewport:{width:1280,height:800}})
 page.on('pageerror',e=>console.log('ERROR',e.message.slice(0,600)))
 page.on('console',m=>{if(m.type()!=='warning'||!m.text().includes('GPU stall'))console.log(m.type(),m.text().slice(0,650))})
 await page.goto(process.argv.includes('offline')?require('url').pathToFileURL(process.cwd()+'/output/walkthrough.html').href:'http://127.0.0.1:8736/')
 await page.waitForSelector('body.ready',{state:'attached',timeout:35000})
 const shot=async n=>{await page.waitForTimeout(650);await page.screenshot({path:'work/www-'+n+'.jpg',quality:88});console.log(n)}

 const click=id=>page.click('#'+id)
 const level=async n=>page.locator('#edgeLevel').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},n)
 await click('views button:nth-child(4)')
 await shot('sat-default')
 await click('lights');await click('master');await shot('sat-off')
 await click('colors button:nth-child(5)');await shot('sat-blue')
 await click('colors button:nth-child(7)'); await click('dismiss');await shot('sat-cyan');await click('lights');await click('house');await shot('sat-mixed');await click('house');await level(100);await click('dismiss');await shot('sat-bright')
 await page.mouse.move(650,580);await page.mouse.down();await page.mouse.move(650,425,{steps:4});await page.mouse.up()
 await shot('sat-sky')
 await page.mouse.move(650,575);await page.mouse.down();await page.mouse.move(650,270,{steps:4});await page.mouse.up();await click('lights');await level(100);await shot('sat-full')
 await click('colors button:nth-child(2)');await level(65);await shot('sat-gold')
 await level(0);await shot('sat-zero');await page.setViewportSize({width:360,height:740});await shot('sat-mobile')
 await click('colors button:nth-child(7)'); await click('dismiss');await shot('sat-mobile-cyan')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,3000));process.exitCode=1})





