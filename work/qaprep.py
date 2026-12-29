from pathlib import Path
s=Path("work/qa.cjs").read_text(encoding='utf-8-sig').replace("if(i==='movie'){","""if(i==='lights'){
 await page.click('#lights');await shot('panel')
 await page.click('#master');await shot('off')
 await page.click('#colors button:nth-child(5)');await shot('edge')
 await page.click('#colors button:first-child');await page.click('#house')
 await page.click('#dismiss')
 continue
}
if(i==='sit'){
 await page.mouse.click(324,587)
 await page.waitForSelector('#stand:not([hidden])',{timeout:6000})
 await shot('seated')
 await page.click('#stand')
 await shot('stand')
 continue
}
if(i==='movie'){""").replace("if(i==='album'){await page.click('#album');await page.click('#next')}","if(i==='panel'){await page.click('#lights')}").replace("await page.click('#end');await shot('cleared')","await page.click('#views button:nth-child(4)');await shot('litfilm');await page.click('#end');await shot('cleared')")
Path('work/lightqa.cjs').write_text(s,encoding='utf8')
