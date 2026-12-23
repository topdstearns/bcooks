(() => {
  'use strict'
  const one = (s, root=document) => root.querySelector(s)
  const all = (s, root=document) => [...root.querySelectorAll(s)]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const mast = one('#mast')
  const menuButton = one('.hamburger')
  function menu(open) {
    mast.classList.toggle('opened', open)
    menuButton.setAttribute('aria-expanded', String(open))
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  }
  menuButton.addEventListener('click', () => menu(!mast.classList.contains('opened')))
  document.addEventListener('click', e => {
    if (!menuButton.contains(e.target)) menu(false)
  })
  document.addEventListener('focusin', e => {
    if (!mast.contains(e.target)) menu(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mast.classList.contains('opened')) {
      menu(false)
      menuButton.focus()
    }
  })
  const navigation = all('#menu a')
  const sections = navigation.map(a => one(a.hash))
  function onScroll() {
    mast.classList.toggle('scrolled', window.scrollY > 35)
    const active = sections.filter(s => s.getBoundingClientRect().top <= Math.max(innerHeight * .36,100)).pop()
    for (const link of navigation) {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  addEventListener('scroll',onScroll,{passive:true})
  onScroll()

  const rail = one('.rail')
  const plates = all('.plate')
  const step = () => plates[1].offsetLeft - plates[0].offsetLeft
  const back = one('.food .prev')
  const forward = one('.food .next')
  const progress = one('.track span')
  function updateRail() {
    const range = rail.scrollWidth - rail.clientWidth
    const x = Math.max(0, Math.min(range,rail.scrollLeft))
    back.disabled = x < 2
    forward.disabled = x >= range - 2
    const fraction = rail.clientWidth / rail.scrollWidth
    progress.style.width = 100 * fraction + '%'
    progress.style.transform = 'translateX(' + 100 * x / rail.clientWidth + '%)'
  }
  function slideBy(n) {
    rail.scrollBy({left:step()*n,behavior:reduce.matches ? 'instant':'smooth'})
  }
  back.addEventListener('click', () => slideBy(-1))
  forward.addEventListener('click', () => slideBy(1))
  rail.addEventListener('scroll', updateRail, {passive:true})
  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      slideBy(e.key==='ArrowRight' ? 1:-1)
    }
  })
  addEventListener('resize', () => {if (innerWidth>760) menu(false);updateRail();onScroll()})
  updateRail()

  const viewer=one('#viewer'), film=one('#film')
  let at=0
  const art=one('.art')
  function loadPhoto(i) {
    at=(i+plates.length)%plates.length
    const card=plates[at]
    art.src=card.href
    art.alt=one('img',card).alt
    one('#detail-title').textContent=one('h3',card).textContent
    one('.detail-bottom p').textContent=one('p',card).textContent
  }
  for (const d of [viewer,film]) {
    one('.close',d).addEventListener('click',()=>d.close())
    d.addEventListener('click',e=>{if(e.target===d)d.close()})
  }
  for(const card of plates) card.addEventListener('click',e=>{
    if(!viewer.showModal||e.ctrlKey||e.metaKey||e.shiftKey) return
    e.preventDefault()
    loadPhoto(+card.dataset.index)
    viewer.showModal()
  })
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft') loadPhoto(at-1)
    if(e.key==='ArrowRight') loadPhoto(at+1)
  })
  one('.next',viewer).addEventListener('click',()=>loadPhoto(at+1))
  one('.prev',viewer).addEventListener('click',()=>loadPhoto(at-1))
  let x0=0,y0=0
  art.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true})
  art.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x0
    if(Math.abs(dx)>52 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y0)*1.5) loadPhoto(at+(dx<0?1:-1))
  })
  viewer.addEventListener('close',()=>{
    plates[at].focus({preventScroll:true})
    plates[at].scrollIntoView({behavior:'instant',block:'nearest',inline:'nearest'})
  })

  const play=one('.play'),video=one('video',film),fallback=one('.video-fallback')
  play.addEventListener('click',e=>{
    if(!film.showModal||e.metaKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    fallback.hidden=true
    video.hidden=false
    film.showModal()
    video.src=play.href
    video.play().catch(()=>{/* Native play controls remain available. */})
  })
  video.addEventListener('error',()=>{if(film.open){fallback.hidden=false;video.hidden=true}})
  film.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load()})

  const buttons=all('[data-screen]'),panels=all('.screen'),more=one('.more')
  let selected=0,expanded=false
  function select(i,open) {
    selected=i
    expanded=open
    panels.forEach((panel,n)=>{
      panel.hidden=i!==n
      buttons[n].setAttribute('aria-pressed',String(n===i))
    })
    const rows=all('li',panels[i])
    rows.forEach((row,n)=>{row.hidden=!open && n>=5})
    more.hidden=rows.length<=5
    more.setAttribute('aria-controls',panels[i].id)
    more.setAttribute('aria-expanded',String(open))
    one('span',more).textContent=open?'Show fewer':i===1?'Show all appearances':'Show all '+buttons[i].textContent.toLowerCase()
    one('svg',more).style.transform=open?'rotate(45deg)':'none'
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i,false)))
  more.addEventListener('click',()=>{
    const closing=expanded
    select(selected,!expanded)
    if(closing) {one('.coverage').scrollIntoView({block:'start',behavior:'instant'}); buttons[selected].focus({preventScroll:true})}
    else one('a',all('li',panels[selected])[5]).focus({preventScroll:true})
  })
  select(0,false)
  document.documentElement.classList.add('js')
})()
