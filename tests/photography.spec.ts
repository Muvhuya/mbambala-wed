import { test, expect } from '@playwright/test'
import { wedding } from '../lib/content'

test('Optional photographs support native mobile browsing and desktop scroll transitions',async({page},info)=>{
  // Preview fixtures exist only in this isolated browser. No venue or attire is published.
  const figures=wedding.photos.map(p=>'<figure><img src="'+p.src+'" alt=""></figure>').join('')
  const fixture='<section class="attire-gallery"><h2>Traditional attire</h2><div class="attire-window" tabindex="0"><div class="attire-track">'+figures+'</div></div></section>'
    +'<section class="venue"><div class="venue-frame"><img src="'+wedding.photos[2].src+'" alt=""></div><div class="venue-copy"><h2>'+wedding.town+'</h2></div></section>'
  await page.setViewportSize({width:393,height:852})
  await page.goto('/#countdown')
  await expect(page.locator('.attire-gallery,.venue')).toHaveCount(0)
  await page.locator('#countdown').evaluate((el,html)=>el.insertAdjacentHTML('beforebegin',html),fixture)
  await page.locator('.attire-window').evaluate(el=>el.scrollTo({left:240,behavior:'instant'}))
  expect(await page.locator('.attire-window').evaluate(el=>el.scrollLeft)).toBeGreaterThan(0)
  await page.locator('.attire-window').evaluate(el=>el.scrollLeft=0)
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect(page.locator('.pin-spacer .attire-gallery')).toHaveCount(1)
  await page.locator('.pin-spacer').evaluate(el=>window.scrollTo({top:scrollY+el.getBoundingClientRect().top+200,behavior:'instant'}))
  await expect.poll(()=>page.locator('.attire-track').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(-5)
  await page.screenshot({path:info.outputPath('gallery.jpg'),quality:58})
  await page.locator('.venue').evaluate(el=>window.scrollTo({top:scrollY+el.getBoundingClientRect().top-innerHeight*.42,behavior:'instant'}))
  await expect(page.locator('.venue-frame')).toHaveCSS('clip-path',/inset/)
  await page.screenshot({path:info.outputPath('venue.jpg'),quality:58})
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('.pin-spacer')).toHaveCount(0)
})
