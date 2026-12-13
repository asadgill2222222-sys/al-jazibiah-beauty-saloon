'use strict';

const menu = document.getElementById('menu');
const opener = document.querySelector('button.toggle');
const cover = document.querySelector('.hero');
const header = document.querySelector('header');
const chat = document.querySelector('a.float');

function watchDialog(dialog, onDismiss) {
  let origin;
  const close = dialog.querySelector('button');
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const all = dialog.querySelectorAll('button:enabled, a[href]');
    const from = event.shiftKey ? all[0] : all[all.length - 1];
    if (document.activeElement !== from) return;
    event.preventDefault();
    (event.shiftKey ? all[all.length - 1] : all[0]).focus();
  });
  dialog.addEventListener('close', () => {
    onDismiss?.();
    if (origin.hasAttribute('aria-expanded')) origin.setAttribute('aria-expanded','false');
    origin.focus({preventScroll:true});
  });
  return trigger => {
    origin = trigger;
    if (origin.hasAttribute('aria-expanded')) origin.setAttribute('aria-expanded','true');
    dialog.showModal();
    dialog.scrollTop = 0;
    close.focus({preventScroll:true});
  };
}
const openDirectory = watchDialog(menu);
opener.addEventListener('click', () => openDirectory(opener));

function measureCover([entry]) {
  const past = entry.boundingClientRect.bottom <= 0;
  // The initial markup already matches a page opened at the top.
  if (past === header.classList.contains('past-hero')) return;
  header.classList.toggle('past-hero',past);
  if (chat) {
    chat.hidden = !past;
    chat.inert = !past;
  }
}
const observer = new IntersectionObserver(measureCover,{threshold:[0,.001]});
observer.observe(cover);

const coverImage = cover.querySelector('img[data-wide-alt]');
if (coverImage) {
  const wide = matchMedia('(min-width:768px)');
  function setDescription() {
    const alt = wide.matches ? coverImage.dataset.wideAlt : coverImage.parentElement.dataset.alt;
    if (coverImage.alt !== alt) coverImage.alt = alt;
  }
  wide.addEventListener('change',setDescription);
  setDescription();
}

const reel = document.querySelector('.reel');
if (reel) {
  const controls = document.querySelector('.reading .controls');
  const [back,forward] = controls.querySelectorAll('button');
  function ends() {
    const distance = reel.scrollWidth - reel.clientWidth;
    controls.hidden = distance <= 1;
    back.disabled = reel.scrollLeft < 1;
    forward.disabled = reel.scrollLeft > distance - 1;
    reel.tabIndex = controls.hidden ? -1 : 0;
  }
  function step(direction) {
    const [one,two] = reel.children;
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    reel.scrollBy({left:direction*(two.offsetLeft-one.offsetLeft),behavior:reduced?'instant':'smooth'});
  }
  forward.addEventListener('click',()=>step(1));
  back.addEventListener('click',()=>step(-1));
  reel.addEventListener('scroll',ends,{passive:true});
  new ResizeObserver(ends).observe(reel);
}

const chapters = [...document.querySelectorAll('.chapters article')];
if (chapters.length) {
  const wide = matchMedia('(min-width:768px)');
  const contents = document.querySelector('.guidebook nav');
  let scheduled = false;
  function highlight() {
    const line = wide.matches ? 150 : contents.getBoundingClientRect().bottom + 50;
    const active = chapters.findLast(section=>section.getBoundingClientRect().top<=line) || chapters[0];
    for (const link of contents.children) {
      if (link.hash === '#'+active.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    scheduled = false;
  }
  function update() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(highlight);
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  new ResizeObserver(update).observe(contents);
}

const album = document.getElementById('album');
if (album) {
  const gallery = [...document.querySelectorAll('.gallery figure')];
  const stage = album.querySelector('figure');
  let index;
  function putBack() {
    const picture = stage.querySelector('picture');
    if (!picture) return;
    picture.firstElementChild.sizes = picture.dataset.restore;
    gallery[index].prepend(picture);
  }
  const present = watchDialog(album,putBack);
  function show(i) {
    putBack();
    index = (i+gallery.length)%gallery.length;
    const entry = gallery[index];
    const photo = entry.querySelector('picture');
    photo.dataset.restore = photo.firstElementChild.sizes;
    photo.firstElementChild.sizes = '(min-width: 900px) 800px, 90vw';
    stage.prepend(photo);
    stage.querySelector('figcaption').textContent = entry.querySelector('figcaption span').textContent;
  }
  gallery.forEach((entry,i) => {
    const button = entry.querySelector('button');
    button.hidden = false;
    button.addEventListener('click',() => {
      show(i);
      present(button);
    });
  });
  const tools = album.querySelector('.controls');
  tools.hidden = false;
  tools.firstElementChild.addEventListener('click',()=>show(index-1));
  tools.lastElementChild.addEventListener('click',()=>show(index+1));
  album.addEventListener('keydown',event => {
    if (event.key==='ArrowLeft') show(index-1);
    if (event.key==='ArrowRight') show(index+1);
  });
}
