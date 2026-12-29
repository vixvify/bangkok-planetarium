from pathlib import Path
s=Path('work/lightqa.cjs').read_text(encoding='utf8')
s=s[:s.index(" await shot('start')")]+"""
 const click=id=>page.click('#'+id)
 const level=async n=>page.locator('#edgeLevel').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},n)
 await click('views button:nth-child(4)')
 await shot('cove-default')
 await click('lights');await click('master');await shot('cove-off')
 await click('colors button:nth-child(5)');await shot('cove-blue')
 await click('dismiss')
 await page.mouse.move(650,580);await page.mouse.down();await page.mouse.move(650,755,{steps:4});await page.mouse.up()
 await shot('cove-sky')
 await click('lights');await level(100);await shot('cove-full')
 await click('colors button:nth-child(2)');await level(65);await shot('cove-gold')
 await level(0);await shot('cove-zero')
 await click('dismiss')
""" +s[s.index(' }finally{'):]
Path('work/coveqa.cjs').write_text(s,encoding='utf8')
