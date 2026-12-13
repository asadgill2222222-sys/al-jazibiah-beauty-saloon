import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { dependency } from './dependencies.mjs';
import { inspectContrast } from './contrast-render.mjs';
const { chromium } = (await dependency('playwright-core')).default;
import { pages, serve, mobile, executablePath, root, decodeHero } from './server.mjs';

const widths = [360,390,430];
const files = [...pages,'404.html'];
const robots = await readFile(path.join(root,'robots.txt'), 'utf8');
const home = await readFile(path.join(root, 'index.html'), 'utf8');
const site = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin;
const sitemap = await readFile(path.join(root,'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!/^https?:/.test(site) || !/^User-agent: \*$/m.test(robots) || !/^Allow: \/$/m.test(robots) || /^Disallow:\s*\S/m.test(robots) ||
    robots.match(/^Sitemap: (\S+)$/m)?.[1] !== site + '/sitemap.xml' || locations.length !== pages.length ||
    pages.some(file => !locations.includes(site + '/' + (file === 'index.html' ? '' : file)))) {
  throw Error('Inconsistent site origin or sitemap routes');
}
const issues = [];
const descriptions = new Set();
const images = new Set();
// Check the source too, including metadata, alternative text, comments and hidden controls.
const banned = /(?<![a-z])AED(?![a-z])|\b(?:per\s+day|daily\s+rate|monthly\s+rate|same[\s-]+day|24\/7|licensed|licence|license|permit|certified|accredited|guarantee|warranty|award|No\.\s*1|best\s+in|leading|our\s+work|ve[s]age)\b/i;
const counts = /(?:\d[\d,.]*\+?\s*(?:Google\s+)?reviews?\b|\breviews?\s*[:(]?\s*\d|reviewCount|ratingCount)/i;
const hours = /(?:openingHours|\b(?:[01]?\d|2[0-3]):[0-5]\d\b|\b\d{1,2}(?:[.:]\d\d)?\s*[ap]\.?m\b|\b(?:open|hours|daily|from)\s*(?:at|from|:)?\s*\d{1,2}\s*(?:-|–|to)\s*\d{1,2}\b)/i;
for (const file of [...files, 'site.js', 'site.css']) {
  const source = await readFile(path.join(root,file), 'utf8');
  const copy = source.replace(/\s(?:href|src|srcset)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, ' ')
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, code) => String.fromCodePoint(Number(/^x/i.test(code) ? '0' + code : code)));
  const text = copy.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|\s+/gi, ' ');
  if (banned.test(copy) || banned.test(text)) issues.push(file + ' contains prohibited copy');
  if (/\bmas[s]age\b/i.test(source) || /\byears?\b/i.test(copy)) issues.push(file + ' contains an unsupported service or experience claim');
  if (counts.test(copy) || counts.test(text)) issues.push(file + ' contains a review count');
  if (hours.test(copy) || hours.test(text)) issues.push(file + ' contains opening hours');
  const plain = file.endsWith('.html') ? copy.replace('<span>4.7 on Google</span>', '') : copy;
  if (/\b4\.7\b|aggregateRating|ratingValue|\b\d(?:\.\d+)?\s*(?:stars?\b|on Google\b)/i.test(plain) ||
      (file.endsWith('.html') && /\b\d(?:\.\d+)?\s*\/\s*5\b/.test(plain))) {
    issues.push(file + ' contains a rating outside the closing text');
  }
  for (const match of source.matchAll(/\bimages\/([\w.-]+)/g)) images.add(match[1]);
}
const assets = await readdir(path.join(root,'images'));
for (const name of images) if (!assets.includes(name)) issues.push('Missing image ' + name);
for (const name of assets) if (!images.has(name)) issues.push('Unreferenced image ' + name);
if ((await stat(path.join(root,'images/whatsapp-preview.jpg'))).size >= 300000) issues.push('Oversized preview');
if (issues.length) throw Error(issues.join('\n'));
const {server, origin} = await serve();
let browser;

function inspectLayout() {
  const errors = [];
  const scope = document.querySelector('dialog[open]') || document.body;
  if (/\b(19|20)\d\d\b|\byears?\b/i.test(scope.innerText)) errors.push('Year or experience claim');
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth ||
      scope.scrollWidth > scope.clientWidth) errors.push('Horizontal overflow');
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (!node.textContent.trim() || node.parentElement.closest('script,style,svg')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (range.getBoundingClientRect().height && node.parentElement.checkVisibility() &&
        parseFloat(getComputedStyle(node.parentElement).fontSize) < 16) {
      errors.push('Small text: ' + node.textContent.trim());
    }
  }
  for (const el of scope.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (!el.checkVisibility({visibilityProperty:true})) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 44 || rect.height < 44) errors.push('Small target: ' + el.outerHTML.slice(0,120));
  }
  const footer = document.querySelector('footer');
  for (const summary of footer.querySelectorAll('summary')) {
    if (summary.getBoundingClientRect().height < 56) errors.push('Small footer summary');
  }
  for (const link of footer.querySelectorAll('a')) {
    if (link.checkVisibility() && (link.scrollWidth>link.offsetWidth+1 || link.getBoundingClientRect().right>innerWidth || link.offsetHeight>55)) errors.push('Wrapped or clipped footer link');
    if (getComputedStyle(link).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  }
  if (footer.querySelector('.big').scrollWidth > footer.querySelector('.big').clientWidth + 1) errors.push('Wordmark overflow');
  return errors;
}

async function inspectReferences({servicePage,site,pages}) {
  const errors = [];
  const urls = new Set();
  const missing = location.pathname === '/404.html';
  const canonical = site + (location.pathname === '/index.html' ? '/' : location.pathname);
  const links = document.querySelectorAll('link[rel=canonical]');
  if (links.length !== 1 || links[0]?.getAttribute('href') !== canonical) errors.push('Invalid canonical URL');
  if (missing !== !!document.querySelector('meta[name=robots][content*=noindex]')) errors.push('Invalid indexing directive');
  if (missing && !document.querySelector('.hero a[href="/"]')) errors.push('Missing return link');
  const preview = site + '/images/whatsapp-preview.jpg';
  function meta(key, expected) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const tags = document.querySelectorAll('meta[' + attr + '="' + key + '"]');
    const value = tags[0]?.content;
    if (tags.length !== 1 || !value?.trim() || (expected !== undefined && value !== expected)) errors.push('Invalid ' + key);
    return value;
  }
  const description = meta('description');
  const metadata = [...document.querySelectorAll('meta:not([name="viewport"]), img, [aria-label], [data-alt], [data-wide-alt], script[type="application/ld+json"]')]
    .flatMap(el => [el.content, el.alt, el.ariaLabel, el.dataset.alt, el.dataset.wideAlt, el.textContent]);
  const rating = /\b[0-5]\.\d+\b|\brating\b|aggregateRating|ratingValue/i;
  if ([document.title, document.querySelector('.hero').innerText, ...metadata].some(value => rating.test(value?.replace(site, '')))) {
    errors.push('Rating in hero, metadata or alternative text');
  }
  meta('theme-color', getComputedStyle(document.documentElement).getPropertyValue('--alabaster').trim());
  meta('og:type', 'website');
  meta('og:site_name', 'Al Jazibiah Beauty Saloon');
  meta('og:url', canonical);
  meta('og:image:width', '1200');
  meta('og:image:height', '630');
  meta('og:image:alt');
  meta('twitter:card', 'summary_large_image');
  for (const name of ['og:', 'twitter:']) {
    meta(name + 'title', document.title);
    meta(name + 'description', description);
    meta(name + 'image', preview);
  }
  const tel='tel:+971502430796';
  const land='tel:+97165317173';
  const pin='https://www.google.com/maps/search/?api=1&query=Al%20Jazibiah%20Beauty%20Saloon%20Hay%20Al%20Nahda%20Sharjah&query_place_id=ChIJcVZpHXdcXz4RUUtDCuiiZ4I';
  const account='https://www.instagram.com/jazibiah.beauty/';
  const route=location.pathname.slice(1).replace(/\.html$/,'') || 'index';
  const title=document.querySelector('h1').textContent.trim();
  const prefills = {
    '404':'book a visit',index:'book a visit',treatments:'ask about Treatments',
    'your-visit':'plan an appointment after reading Your visit',
    'care-guide':'ask about the Care guide','style-inspiration':'ask about a look from Style inspiration',
    about:'ask about the salon after reading About',faq:'ask a question about FAQ & booking',
    contact:'get directions from the Contact page'
  };
  const message="Hello Al Jazibiah, I'd like to "+(servicePage ? 'ask about '+title : prefills[route])+'.';
  const chat="https://wa.me/971502430796?text="+encodeURIComponent(message).replaceAll("'",'%27');
  const chats=[...document.querySelectorAll('a[href*="wa.me"]')];
  if(chats.length<2 || chats.some(a=>a.href!==chat || new URL(a.href).searchParams.get('text')!==message)) errors.push('Wrong WhatsApp destination or prefill');
  function checkReference(value, base, isLink = false) {
    let url;
    try {
      url = new URL(value, base);
    } catch {
      errors.push('Invalid URL ' + value);
      return;
    }
    if (url.protocol === 'tel:' && ![tel,land].includes(value)) errors.push('Incorrect phone ' + value);
    if (/wa\.me/i.test(value) && url.href !== chat) errors.push('Incorrect WhatsApp link ' + value);
    if (/instagram\.com/i.test(value) && url.href !== account) errors.push('Incorrect Instagram link ' + value);
    if (url.origin === site) url = new URL(url.pathname + url.search + url.hash, location.origin);
    if (isLink && url.origin !== location.origin && ![tel,pin,account,land,chat].includes(url.href)) errors.push('Unverified link '+value);
    if (url.origin === location.origin) urls.add(url.href);
    else if (!isLink && !['data:', 'blob:'].includes(url.protocol)) errors.push('Remote asset ' + value);
  }
  for (const el of document.querySelectorAll('[src],[href],[srcset],[imagesrcset],meta[property="og:image"],meta[property="og:url"],meta[name="twitter:image"]')) {
    for (const key of ['src','href','srcset','imagesrcset','content']) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const items = key.endsWith('srcset') ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
      for (const item of items) {
        if (missing && !/^(?:\/|https?:\/\/|tel:)/.test(item)) errors.push('Relative 404 URL ' + item);
        checkReference(item, document.baseURI, el.tagName === 'A');
      }
    }
  }
  const visitedSheets = new Set();
  function inspectSheet(sheet) {
    if (visitedSheets.has(sheet)) return;
    visitedSheets.add(sheet);
    const base = sheet.href || document.baseURI;
    for (const rule of sheet.cssRules) {
      for (const match of rule.cssText.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi)) checkReference(match[1], base);
      if (rule.styleSheet) inspectSheet(rule.styleSheet);
    }
  }
  for (const sheet of document.styleSheets) inspectSheet(sheet);
  for(const el of document.querySelectorAll('body:not(.missing) :is(.hero-copy,.hero-copy *:not(svg,path),header),header a,header button.toggle')){
    const style=getComputedStyle(el);
    if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || style.backgroundImage!=='none' || style.boxShadow!=='none' || style.borderStyle!=='none') errors.push('Box behind '+el.tagName);
  }
  const floating = document.querySelector('a.float[hidden][inert]');
  if (!floating || floating.tagName!=='A' || document.querySelectorAll('.float').length!==1 || floating.getAttribute('href')!==chat ||
      floating.getAttribute('aria-label')!=='Chat with Al Jazibiah Beauty Saloon on WhatsApp' ||
      !floating.querySelector('svg path') || floating.querySelector('button') ||
      floating.href !== document.querySelector('.closing .primary')?.href) errors.push('Floating WhatsApp anchor');
  const arabic=[...document.querySelectorAll('span[lang=ar][dir=rtl]')];
  const name='صالون الجاذبية للسيدات';
  if(arabic.length!==1+Number(route==='contact') || !document.querySelector('footer .signature span[lang=ar]') ||
      document.body.textContent.split(name).length-1!==arabic.length ||
      (route==='contact' && !document.querySelector('main .contact span[lang=ar]'))) errors.push('Arabic name placement');
  const loaded=await document.fonts.load('500 22px "Noto Naskh Arabic"', name);
  for(const el of arabic) {
    const s=getComputedStyle(el);
    if(el.textContent!==name || s.direction!=='rtl' || !s.fontFamily.includes('Noto Naskh Arabic') || !loaded.length || loaded[0].status!=='loaded') errors.push('Arabic font and direction');
    const c=document.createElement('canvas').getContext('2d');
    c.direction='rtl'; c.font='500 40px "Noto Naskh Arabic"';
    const joined=c.measureText(name).width;
    if(Math.abs(joined-c.measureText([...name].join('\u200c')).width)<1) errors.push('Arabic text appears disconnected');
  }
  const accounts=[...document.querySelectorAll('a[href*="instagram.com"]')];
  if(accounts.length!==2+Number(route==='contact') || accounts.some(a=>a.href!==account || !a.closest('footer') && !(route==='contact' && a.closest('.contact')))) errors.push('Instagram placement');
  const landlines=[...document.querySelectorAll('a[href="tel:+97165317173"]')];
  if(landlines.length!==1+Number(route==='contact') || landlines.some(a=>a.href!==land || a.innerText!=='Salon landline 06 531 7173' || !a.closest('footer') && !(route==='contact' && a.closest('.contact')))) errors.push('Landline placement');
  if (document.body.textContent.split('06 531 7173').length-1 !== landlines.length) errors.push('Extra landline text');
  if (route==='contact' && document.querySelector('main address')?.textContent!=='Malaka St, Hay Al Nahda, Sharjah') errors.push('Address mismatch');
  if(document.querySelector('.closing .primary')?.href!==chat || document.querySelector('.closing .call')?.href!==tel ||
      !document.querySelector('.closing').innerText.includes('Opening times are confirmed on WhatsApp.')) errors.push('Missing booking information');
  if(!document.querySelector('footer .footbar a[href="tel:+971502430796"]') || document.querySelector('form')) errors.push('Footer number or form');
  const preloads = [...document.querySelectorAll('link[rel=preload][as=image]')];
  const sources = [...document.querySelectorAll('.hero source, .hero img')];
  if (preloads.length !== sources.length || preloads.filter(link => matchMedia(link.media || 'all').matches).length !== (missing ? 0 : 1)) {
    errors.push('Incorrect number of hero preloads');
  }
  for (const source of sources) {
    if (!preloads.some(link => link.fetchPriority === 'high' && link.imageSrcset === source.srcset &&
        link.imageSizes === source.sizes && (!source.media || link.media === source.media))) errors.push('Mismatched hero preload');
  }
  for (const source of document.querySelectorAll('picture source, picture img')) {
    if (!source.sizes || /\bauto\b/.test(source.sizes) ||
        !(+source.getAttribute('width') > 0 && +source.getAttribute('height') > 0) ||
        !source.srcset.split(',').every(src => /-(\d+)\.webp\s+\1w$/.test(src.trim()))) {
      errors.push('Invalid WebP dimensions, sizes or width descriptor');
    }
  }
  const fonts = [...document.querySelectorAll('link[rel=preload][as=font][type="font/woff2"][crossorigin]')];
  if (fonts.length !== 3 || !['body','display','arabic'].every(face =>
    fonts.some(link => link.href === location.origin + '/fonts/' + face + '.woff2'))) errors.push('Incorrect font preloads');
  const faces = [...document.fonts];
  if (faces.length !== 3 || faces.some(face => face.display !== 'swap')) errors.push('Font loading strategy');
  if (document.styleSheets.length !== 1 || !document.querySelector('link[rel=stylesheet][href$="site.css"]') ||
      !document.querySelector('script[defer][src$="site.js"]') || document.querySelector('script[src]:not([defer])')) {
    errors.push('Unexpected CSS or script loading');
  }
  if (document.querySelector('.hero :is(button,.primary,a[href^="tel:"],a[href^="https:"])')) errors.push('Unexpected hero action');
  if (document.querySelectorAll('.hero h1').length!==1 || document.querySelectorAll('.hero p').length!==1) errors.push('Hero structure');
  if (!document.querySelector('button.toggle[aria-controls="menu"][aria-expanded="false"][aria-label="Open menu"]') || !document.querySelector('dialog#menu')) errors.push('Menu contract');
  if (route==='your-visit' && document.querySelectorAll('.step').length!==8) errors.push('Booking sequence');
  if (route==='faq' && document.querySelectorAll('main details').length!==9) errors.push('Missing questions');
  const ratings = [...document.querySelectorAll('.closing .directions span')].filter(el => el.textContent==='4.7 on Google');
  if (ratings.length !== 1 || !ratings[0].checkVisibility() || ratings[0].childElementCount ||
      document.body.innerText.split('4.7').length !== 2) errors.push('Misplaced rating');
  const primary = document.querySelector('.closing a.primary[href^="https://wa.me/971502430796?text="]');
  const mapLinks = [...document.querySelectorAll('.closing a')].filter(link => link.hostname === 'www.google.com');
  if (!primary || !['Open in Google Maps','Read our reviews on Google'].every(label => mapLinks.some(link => link.textContent === label))) errors.push('Missing contact details');

  for(const el of document.querySelectorAll('footer summary')) if(el.getBoundingClientRect().height<44) errors.push('Small footer summary');
  for(const el of document.querySelectorAll('footer a')) if(getComputedStyle(el).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  if(!document.querySelector('footer .big[aria-hidden="true"]')) errors.push('Missing decorative wordmark');
  const menuRoutes = [...document.querySelectorAll('#menu nav a')].map(a=>a.pathname);
  const order = pages.map(file => '/' + file);
  if(menuRoutes.join()!==order.join()) errors.push('Menu routes');
  for(const image of document.images){
    const hero=!!image.closest('.hero');
    if(!image.closest('picture') || !image.alt.trim() || !image.src.endsWith('.webp')) errors.push('Incomplete image metadata');
    if(hero ? image.loading==='lazy'||image.fetchPriority!=='high' : image.loading!=='lazy'||image.decoding!=='async') errors.push('Image loading');
  }
  for(const el of document.querySelectorAll('.step picture')) {
    const r=el.getBoundingClientRect();
    if(el.closest('.step').querySelector('.caption').getBoundingClientRect().top < r.bottom-1) errors.push('Portrait must precede step copy');
    if(Math.abs(r.width/r.height-.8)>.015) errors.push('Step image aspect ratio');
  }
  if (servicePage) {
    for (const selector of ['.story','.included','.journey','.finishing','.audience','.faq-section','.enquiry','.closing']) {
      if (!document.querySelector(selector)) errors.push('Missing ' + selector);
    }
    if (document.querySelectorAll('.step').length !== (route==='treatments/nails'?4:3) || document.querySelectorAll('.faq-section details').length !== 5 || !document.querySelector('.included details')) errors.push('Incomplete service sections');
    if (![...document.querySelectorAll('h2')].some(h => h.textContent === 'Who it’s for')) errors.push('Missing audience');
    const action = document.querySelector('.enquiry a');
    if (action?.href!==chat || action.textContent!=='Ask on WhatsApp') errors.push('Service booking action');
  }
  await Promise.all([...urls].map(async href => {
    const url = new URL(href);
    try {
      if (/\.(?:webp|jpg)$/.test(url.pathname)) {
        const image = new Image();
        image.src = href;
        await image.decode();
        if (url.pathname.endsWith('.webp') && !url.pathname.endsWith('-' + image.naturalWidth + '.webp')) errors.push('Incorrect width ' + href);
        if (url.pathname.endsWith('.jpg') && (image.naturalWidth !== 1200 || image.naturalHeight !== 630)) errors.push('Preview size');
        return;
      }
      const response = await fetch(url, {method:url.hash ? 'GET' : 'HEAD'});
      if (!response.ok) {
        errors.push('Missing ' + href);
      } else if (url.hash) {
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!html.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('Missing fragment ' + href);
      }
    } catch (error) {
      errors.push('Cannot check ' + href + ' (' + error.message + ')');
    }
  }));
  return errors;
}

async function inspectDetails(page, report, servicePage) {
  const details = await page.locator('details').all();
  if (servicePage && !details.length) report('Missing service FAQs');
  for (const item of details) {
    const summary = item.locator(':scope > summary');
    const name = await summary.textContent();
    const wasOpen = await item.evaluate(el => el.open);
    await summary.focus();
    await page.keyboard.press('Enter');
    if (await item.evaluate(el => el.open) === wasOpen) report('Enter failed on ' + name);
    await page.keyboard.press('Space');
    if (await item.evaluate(el => el.open) !== wasOpen) report('Space failed on ' + name);
  }
}

try {
  for (const [route,file,code] of [['/', 'index.html', 200], ['/missing/nested/page/', '404.html', 404]]) {
    const response = await fetch(origin + route);
    if (response.status !== code || await response.text() !== await readFile(path.join(root,file), 'utf8')) {
      issues.push('Wrong response for ' + route);
    }
  }
  browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  for (const file of files) {
    const route = '/' + file;
    const servicePage = file.startsWith('treatments/');
    for (const width of widths) {
      const page = await browser.newPage(mobile(width));
      const report = message => issues.push(route + ' ' + width + ': ' + message);
      page.on('pageerror', error => report(error.message));
      page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
      page.on('requestfailed', request => report('Failed request ' + request.url() + ' ' + request.failure()?.errorText));
      page.on('response', response => { if (response.status() >= 400) report(response.status() + ' ' + response.url()); });
      page.on('request', request => { if (new URL(request.url()).origin !== origin) report('Remote request ' + request.url()); });
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      if (file !== '404.html') await page.evaluate(decodeHero);
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectReferences, {servicePage,site,pages})).forEach(report);
      if (width === widths[0]) {
        const description = await page.locator('meta[name=description]').getAttribute('content');
        if (descriptions.has(description)) report('Duplicate meta description');
        descriptions.add(description);
      }
      (await page.evaluate(inspectContrast)).forEach(report);
      {
        for(const disclosure of await page.locator('details').all()) {
          await disclosure.evaluate(el=>el.open=true);
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await disclosure.evaluate(el=>el.open=false);
        }
      }
      const floating = page.locator('.float');
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Floating link active at the hero');
      const heroSize = await page.locator('.hero').evaluate(el=>el.offsetHeight/innerHeight);
      if (file!=='404.html' && (file==='index.html' ? Math.abs(heroSize-1)>.002 : heroSize<.72 || heroSize>.8)) report('Cover height '+heroSize);
      if (file==='index.html') {
        await page.locator('.hero a[href="#story"]').click();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        if (!(await floating.isVisible()) || !await page.locator('header.past-hero').count()) report('Story link left hero in view');
      }
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight - 18));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Link active before hero fully out');
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight + 10));
      await floating.waitFor({state:'visible'});
      (await page.evaluate(inspectContrast)).forEach(report);
      if (await floating.evaluate(el => el.inert || el.tagName!=='A' || el.offsetWidth < 44 || el.offsetHeight < 44 || !document.querySelector('header.past-hero') || !el.href.startsWith('https://wa.me/971502430796?text=') || el.href!==document.querySelector('.closing .primary').href || el.getBoundingClientRect().bottom>innerHeight-12 || el.getBoundingClientRect().right>innerWidth-12)) report('Invalid floating link or header after hero');
      if (width===390) {
        await page.emulateMedia({reducedMotion:'reduce'});
        if (file==='care-guide.html') {
          const bookmarks=await page.locator('.guidebook nav a').all();
          if (bookmarks.length!==3) report('Care topics missing');
          for(const [i,link] of bookmarks.entries()) {
            await link.click();
            await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
            const key=['nails','brows','skin'][i];
            const top=await page.locator('#'+key).evaluate(item=>item.getBoundingClientRect().top);
            if (top<120 || top>185 || await link.getAttribute('aria-current')!=='location') report('Care link '+key+' top '+top);
            (await page.evaluate(inspectLayout)).forEach(report);
            (await page.evaluate(inspectContrast)).forEach(report);
          }
        }
        if (file==='style-inspiration.html') {
          const zoom=page.getByRole('button',{name:'Enlarge image 1'});
          await zoom.click();
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await page.keyboard.press('ArrowRight');
          if (await page.locator('#album picture').getAttribute('data-image')!=='step-nail-paint') report('Album arrow');
          await page.getByRole('button',{name:'Previous image'}).click();
          if (await page.locator('#album picture').getAttribute('data-image')!=='gallery-1') report('Album button');
          await page.keyboard.press('Escape');
          await page.waitForFunction(()=>document.querySelectorAll('.gallery picture').length===6 && document.activeElement===document.querySelector('.zoom'));
        }
      }
      if (servicePage && width===390) {
        await page.getByRole('button',{name:'Next detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft>100);
        await page.getByRole('button',{name:'Previous detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft<2);
      }
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      if (!await floating.evaluate(el=>el.inert)) report('Floating link not inert on return');
      await page.locator('.closing .primary').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await floating.waitFor({state:'visible'});
      await inspectDetails(page, report, servicePage);
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      const toggle = page.getByRole('button',{name:'Open menu'});
      await toggle.click();
      if (!await page.getByRole('dialog').isVisible() || await toggle.getAttribute('aria-expanded') !== 'true') report('Menu failed to open');
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      const menuItems=page.locator('#menu a,#menu button');
      await menuItems.last().focus();
      await page.keyboard.press('Tab');
      if(!await menuItems.first().evaluate(el=>el===document.activeElement)) report('Tab escaped menu');
      await page.keyboard.press('Shift+Tab');
      if(!await menuItems.last().evaluate(el=>el===document.activeElement)) report('Shift+Tab escaped menu');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.activeElement === document.querySelector('.toggle'));
      await page.close();
    }
    for(const width of [768,1280]) {
      const page = await browser.newPage({viewport:{width,height:900}});
      await page.goto(origin + route);
      await page.evaluate(()=>document.fonts.ready);
      const errors = await page.evaluate(()=>{
        const failures=[];
        if (document.documentElement.scrollWidth>innerWidth) failures.push('Overflow');
        const visible = document.querySelector('footer .columns');
        if (document.querySelector('footer .big').scrollWidth>document.querySelector('footer .big').clientWidth+1) failures.push('Desktop wordmark width');
        if (visible.querySelectorAll(':scope > div').length!==3 || !visible.offsetHeight || document.querySelector('footer .compact').offsetHeight) failures.push('Desktop footer');
        for(const a of visible.querySelectorAll('a')) if(a.offsetHeight<44 || a.offsetWidth<44 || a.getBoundingClientRect().right>innerWidth+1 || getComputedStyle(a).textDecorationLine!=='none' || a.scrollWidth>a.offsetWidth+1) failures.push('Footer links');
        for(const [i,step] of [...document.querySelectorAll('.step')].entries()) {
          const img = step.querySelector('picture').getBoundingClientRect();
          const label = step.querySelector('.caption').getBoundingClientRect();
          if (Math.abs(img.width/img.height-.8)>.015 || (img.left<label.left)!==(i%2===0)) failures.push('Step layout');
        }
        return failures;
      });
      if(width===1280 && file==='index.html') {
        const entries=await page.locator('.preview .entry').all();
        if(entries.length!==5) errors.push('Home treatment count');
        for(const entry of entries) {
          await entry.focus();
          if(!await entry.evaluate(el=>el.matches(':focus') && el.querySelector('picture') && el.pathname.startsWith('/treatments/'))) errors.push('Service selection');
        }
      }
      issues.push(...errors.map(e=>route+' '+width+': '+e));
      await page.close();
    }
    if (servicePage) {
      const page = await browser.newPage({...mobile(390), javaScriptEnabled:false});
      await page.goto(origin + route);
      await inspectDetails(page, message => issues.push(route + ' without JavaScript: ' + message), true);
      await page.close();
    }
    console.log(route, widths.join('/'));
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(issues.length ? issues.join('\n') : 'ALL OK at 360/390/430 on all ' + files.length + ' URLs, including rendered contrast, menu and focus, Big Wordmark footer, no-box heroes, RTL Noto Naskh Arabic joining, WhatsApp <a> visibility and prefills, telephone, Maps, Instagram and internal links');
process.exitCode = issues.length ? 1 : 0;
