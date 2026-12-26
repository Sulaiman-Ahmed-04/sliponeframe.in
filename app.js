(async () => {
  'use strict'
  const byId = id => document.getElementById(id)
  const make = (tag, className, value) => {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (value != null) node.textContent = value
    return node
  }
  const previewDraft = new URLSearchParams(location.search).get('draft') === '1'
  const data = previewDraft ? await window.PortfolioStore.load().catch(() => window.PORTFOLIO) : window.PORTFOLIO
  const {profile, projects, showreel} = data
  const safeMedia = value => {
    if (!value) return ''
    if (window.PortfolioStore.isLocalMediaUrl(value)) return value
    try {
      const resolved = new URL(value, document.baseURI)
      if (['https:', 'http:'].includes(resolved.protocol)) return resolved.href
      if (resolved.protocol === 'file:' && location.protocol === 'file:' && !/^[a-z][\w+.-]*:/i.test(value)) return value
    } catch {}
    return ''
  }
  const icons = {
    pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM14.5 10a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z',
    hand:'M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-7 7-2.5 0-4-1-5.5-3l-4-6.2c-.7-1.2.8-2.7 2-1.8L8 13',
    mail:'M3 5h18v14H3zM3 6l9 7 9-7',
    film:'M2 4h20v16H2zM6 4v16m12-16v16M2 8h4m-4 4h4m-4 4h4m12-8h4m-4 4h4m-4 4h4',
    play:'M6 3l15 9-15 9z', grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    edit:'M3 6h10m5 0h3M3 12h3m6 0h9M3 18h9m5 0h4M16 3v6M9 9v6m5 0v6',
    download:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
    motion:'M3 5h7v7H3zM14 12l4-4 4 4-4 4zM4 19h13m-7-4 4 4-4 4',
    reels:'M5 3h14v18H5zM5 8h14M8 3l3 5m2-5 3 5m-6 3 5 3-5 3z',
    ad:'M3 9l15-5v16L3 15zM5 16l2 5h3l-2-4m13-9 1-1m-1 5h2',
    cinema:'M3 7h18v13H3zM3 7l17-4-1-3L2 4zM9 7l2-4m4 3 2-4',
    instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1-5h.01',
    linkedin:'M3 9h4v12H3zM5 3v2m7 4v12m0-7c0-6 8-6 8 0v7',
    youtube:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm6 4 5 3-5 3z'
  }
  function icon(key) {
    const namespace = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(namespace, 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('class', 'icon')
    svg.setAttribute('aria-hidden', 'true')
    const path = document.createElementNS(namespace, 'path')
    path.setAttribute('d', icons[key])
    svg.append(path)
    return svg
  }
  document.querySelectorAll('[data-icon]').forEach(el => el.append(icon(el.dataset.icon)))
  const fullName = profile.name.trim() || 'Sulaiman Ahmed'
  const names = fullName.split(/\s+/)
  const first = names.shift()
  const last = names.join(' ')
  const initials = [first[0],last[0]].filter(Boolean).join('')
  const displayName = (tag, period) => [make('span','',first),make('em','',last+(period?'.':''))]
  byId('hero-title').replaceChildren(...displayName('h1',true))
  byId('about-title').replaceChildren(document.createTextNode(first+' '),make('em','',last+'.'))
  document.title = 'Slip One Frame | '+fullName+' · '+profile.title
  document.querySelector('.id-top b').textContent = initials
  byId('badge-name').textContent = fullName
  byId('badge-role').textContent = byId('hero-role').textContent = profile.title
  byId('hero-intro').textContent = profile.headline
  byId('bio').textContent = profile.bio
  document.querySelector('.location-name').textContent = profile.location
  byId('languages').textContent = profile.languages ? 'Languages · '+profile.languages : ''
  byId('copyright').textContent = '© '+new Date().getFullYear()+' Slip One Frame · '+fullName
  const portrait = safeMedia(profile.portrait) || 'assets/sulaiman-portrait.webp'
  const demoPortrait = portrait.includes('assets/dummy-portrait.webp')
  for (const id of ['badge-portrait','about-portrait']) {
    const img = byId(id)
    img.src = portrait
    img.alt = demoPortrait ? 'Fictional editor portrait used as a placeholder' : fullName
  }
  for (const id of ['portrait-credit','about-portrait-credit']) {
    byId(id).hidden = !demoPortrait
    byId(id).textContent = demoPortrait ? 'Demo portrait' : ''
  }
  const cv = safeMedia(profile.resume)
  byId('resume').hidden = !cv
  if (cv) byId('resume').href = cv
  const email = (profile.email || '').trim()
  for (const id of ['email-cta','email-text']) {
    byId(id).hidden = !email
    if (email) byId(id).href = 'mailto:'+email
  }
  byId('email-text').textContent = email
  const skills = Array.isArray(profile.specialties) ? profile.specialties : String(profile.specialties || '').split(/[,•]/)
  byId('skills').replaceChildren(...skills.map(s => s.trim()).filter(Boolean).map(s => make('span','',s)))

  const viewer = byId('viewer')
  const video = byId('video')
  const credit = make('p', 'viewer-credit')
  byId('viewer-description').after(credit)
  const controls = make('div', 'frame-controls')
  const time = make('output', 'frame-position')
  time.setAttribute('aria-label', 'Current frame')
  time.setAttribute('aria-live', 'off')
  const previous = make('button', '', '−1 frame')
  const next = make('button', '', '+1 frame')
  previous.type = next.type = 'button'
  previous.setAttribute('aria-label', 'Step back one frame')
  next.setAttribute('aria-label', 'Step forward one frame')
  controls.setAttribute('role','group')
  controls.setAttribute('aria-label','Frame controls')
  controls.append(time, previous, next)
  byId('viewer-description').before(controls)
  const demoFilms = new Set(['assets/pace.mp4','assets/quick-cuts.mp4','assets/noir.mp4','assets/after-rain.mp4','assets/showreel.mp4'])
  const companion = make('button', 'companion-clip')
  companion.type = 'button'
  credit.after(companion)
  const sourceButton = make('button', 'companion-clip', 'Source footage')
  sourceButton.type = 'button'
  sourceButton.setAttribute('aria-label', 'Source footage')
  sourceButton.hidden = true
  video.after(sourceButton)
  let activeFilm
  sourceButton.addEventListener('click', () => {
    const film = activeFilm
    video.pause()
    viewer.close()
    compareFilm(film)
  })
  let mate
  companion.addEventListener('click', () => {
    if (mate) openViewer(mate)
  })
  const chapterSelect = byId('chapter-select')
  function setChapters(item, isReel) {
    let entries = []
    if (isReel && item.chapterSource === item.video && Array.isArray(item.chapters)) {
      entries = item.chapters.filter(part => part.title && Number.isFinite(part.start) && part.start >= 0)
    } else if (isReel && item.demo && item.video === 'assets/showreel.mp4') {
      entries = ['Motion graphics', 'Social reel', 'Product ad', 'Cinematic short'].map((title, i) => ({title, start: i * 6}))
    }
    byId('chapter-label').hidden = entries.length === 0
    chapterSelect.replaceChildren(...entries.map(part => new Option(part.title, String(part.start))))
  }
  let fps = 0
  function frameState() {
    if (!fps || !Number.isFinite(video.duration) || !video.duration || video.readyState < 1) return
    const last = Math.max(0, Math.round(video.duration * fps) - 1)
    const current = Math.min(last, Math.floor(video.currentTime * fps + 0.0001))
    return {current, last}
  }
  function reflectFrame() {
    if (controls.hidden) return
    const state = frameState()
    time.textContent = state ? 'Frame ' + String(state.current + 1).padStart(3, '0') : 'Frame —'
    previous.disabled = !state || !state.current
    next.disabled = !state || state.current >= state.last
  }
  function stepFrame(direction) {
    const state = frameState()
    if (!state) return
    video.pause()
    const target = Math.max(0, Math.min(state.last, state.current + direction))
    // Seek to the middle of the frame to avoid rounding across its boundary.
    video.currentTime = Math.min((target + 0.5) / fps, video.duration)
    reflectFrame()
  }
  previous.addEventListener('click', () => stepFrame(-1))
  next.addEventListener('click', () => stepFrame(1))
  for (const name of ['loadedmetadata','timeupdate','seeked','durationchange']) video.addEventListener(name, reflectFrame)
  function openViewer(item, imageOnly = false, isReel = false) {
    activeFilm = item.sourceTracks && !imageOnly ? item : null
    sourceButton.hidden = !activeFilm
    viewer.style.setProperty('--media-ratio', item.aspect === 'square' ? 1 : item.aspect === 'portrait' ? 9 / 16 : 16 / 9)
    mate = !imageOnly && item.companionId ? projects.find(candidate => candidate.id === item.companionId && candidate.id !== item.id) : null
    companion.hidden = !mate
    companion.textContent = mate ? (mate.sourceFootage ? 'View source footage' : 'Watch finished cut') : ''
    viewer.dataset.aspect = imageOnly ? 'still' : item.aspect || 'landscape'
    const requestedRate = Number(item.fps)
    fps = requestedRate >= 1 && requestedRate <= 240 ? requestedRate : (demoFilms.has(item.video) && item.demo ? 24 : 0)
    controls.hidden = imageOnly || !fps
    previous.disabled = next.disabled = true
    time.textContent = 'Frame —'
    credit.hidden = !item.credit
    credit.textContent = item.credit || ''
    byId('viewer-title').textContent = item.title
    byId('viewer-category').textContent = [item.category || (imageOnly ? 'Gallery' : 'Showreel'), item.demo ? 'Demo' : ''].filter(Boolean).join(' / ')
    byId('viewer-description').textContent = item.description || ''
    byId('viewer-status').textContent = ''
    byId('still-view').hidden = !imageOnly
    video.hidden = imageOnly
    setChapters(item, isReel)
    if (viewer.open) {
      viewer.querySelector('.close').focus({preventScroll: true})
    } else {
      viewer.showModal()
    }
    viewer.scrollTop = 0
    if (imageOnly) {
      byId('still-view').src = safeMedia(item.image)
      byId('still-view').alt = item.alt || item.title
    } else {
      video.poster = safeMedia(item.poster)
      video.src = safeMedia(item.video)
      video.play().catch(() => {})
    }
  }
  video.addEventListener('loadedmetadata', () => {
    if (!video.videoHeight) return
    viewer.style.setProperty('--media-ratio', video.videoWidth / video.videoHeight)
    viewer.dataset.aspect = video.videoWidth === video.videoHeight ? 'square' : video.videoHeight > video.videoWidth ? 'portrait' : 'landscape'
  })
  video.addEventListener('timeupdate', () => {
    if (byId('chapter-label').hidden || document.activeElement === chapterSelect) return
    const parts = Array.from(chapterSelect.options)
    const selected = parts.filter(option => Number(option.value) <= video.currentTime).at(-1)
    if (selected) chapterSelect.value = selected.value
  })
  byId('chapter-select').addEventListener('change', event => {video.currentTime = Number(event.target.value)})
  video.addEventListener('error', () => {
    if (viewer.open && video.hasAttribute('src')) byId('viewer-status').textContent = 'This video could not load. Check its media link in the studio.'
  })
  viewer.addEventListener('close', () => {
    video.pause()
    video.removeAttribute('src')
    video.load()
    mate = null
    byId('still-view').removeAttribute('src')
  })
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return
    const bounds = viewer.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close()
  })
  const playReel = () => openViewer(showreel,false,true)
  byId('showreel').addEventListener('click',playReel)
  byId('rail-play').addEventListener('click',playReel)
  byId('rail-time').textContent = showreel.duration
  byId('reel-name').textContent = showreel.title
  byId('rail-label').textContent = showreel.demo ? 'Demo reel' : 'Showreel'
  function thumbnail(src, alt = '') {
    const img = make('img')
    const url = safeMedia(src)
    if (url) img.src = url
    img.alt = alt
    img.loading = 'lazy'
    return img
  }
  byId('filmstrip').replaceChildren(...projects.filter(p=>p.poster).slice(0,7).map(p=>thumbnail(p.poster)))
  const aiPreview = location.hash === '#ai-work' && projects.some(item => item.category === 'AI Work')
  let currentFilter = aiPreview ? 'AI Work' : 'All work'
  const comparison = byId('ai-comparison')
  const finalPlayer = byId('comparison-final')
  const angles = ['a', 'b'].map(key => ({
    kind: key + '-roll', player: byId('source-' + key), cue: byId('cue-' + key), lane: byId('lane-' + key)
  }))
  let comparisonFilm
  let syncTick = 0
  function syncAngles(force = false) {
    if (!comparison.open || !comparisonFilm) return
    const time = finalPlayer.currentTime
    const frame = Math.floor(time * comparisonFilm.fps)
    for (const angle of angles) {
      const shot = comparisonFilm.sourceTracks[angle.kind].clips.find(c => c.start <= frame && c.end > frame)
      angle.cue.textContent = shot ? shot.title : 'No shot on this track'
      if (angle.player.readyState && (force || Math.abs(angle.player.currentTime - time) > .10)) {
        angle.player.currentTime = time
      }
      angle.player.playbackRate = finalPlayer.playbackRate
      angle.lane.style.setProperty('--position', (100 * time / (finalPlayer.duration || 1)) + '%')
    }
  }
  function followPlayback() {
    syncAngles()
    if (!finalPlayer.paused && comparison.open) syncTick = requestAnimationFrame(followPlayback)
  }
  function startAngles() {
    syncAngles(true)
    for (const angle of angles) angle.player.play().catch(() => {})
    cancelAnimationFrame(syncTick)
    followPlayback()
  }
  function pauseAngles() {
    cancelAnimationFrame(syncTick)
    for (const angle of angles) angle.player.pause()
    syncAngles(true)
  }
  finalPlayer.addEventListener('playing', startAngles)
  for (const event of ['pause', 'waiting', 'ended']) finalPlayer.addEventListener(event, pauseAngles)
  finalPlayer.addEventListener('seeked', () => syncAngles(true))
  for (const angle of angles) angle.player.addEventListener('loadedmetadata', () => syncAngles(true))
  function compareFilm(film) {
    comparisonFilm = film
    byId('comparison-title').textContent = film.title + ' / Source footage'
    finalPlayer.poster = safeMedia(film.poster)
    finalPlayer.src = safeMedia(film.video)
    const frameCount = Math.max(...Object.values(film.sourceTracks).flatMap(track => track.clips.map(c => c.end)))
    for (const angle of angles) {
      const track = film.sourceTracks[angle.kind]
      angle.player.src = safeMedia(track.video)
      angle.lane.replaceChildren(...track.clips.map(c => {
        const button = make('button', '', c.title)
        button.title = angle.kind.toUpperCase() + ' · ' + c.title + ' · ' + (c.start / film.fps).toFixed(2) + 's'
        button.setAttribute('aria-label', 'Seek to ' + button.title)
        button.style.left = (100 * c.start / frameCount) + '%'
        button.style.width = (100 * (c.end - c.start) / frameCount) + '%'
        button.addEventListener('click', () => { finalPlayer.currentTime = c.start / film.fps })
        return button
      }))
    }
    byId('take-count').textContent = film.rushes.length + ' full-length clips'
    byId('rush-library').replaceChildren(...film.rushes.map(shot => {
      const button = make('button', 'rush-preview')
      button.type = 'button'
      button.setAttribute('aria-label', 'Play full take: ' + shot.title)
      button.append(thumbnail(shot.poster), make('span', '', shot.title), make('small', '', shot.duration))
      button.addEventListener('click', () => {
        finalPlayer.pause()
        openViewer({...shot, category: film.title + ' / Original take'})
      })
      return button
    }))
    comparison.showModal()
    comparison.scrollTop = 0
    syncAngles(true)
  }
  comparison.addEventListener('close', () => {
    comparisonFilm = null
    cancelAnimationFrame(syncTick)
    for (const player of [finalPlayer, ...angles.map(angle => angle.player)]) {
      player.pause()
      player.removeAttribute('src')
      player.load()
    }
  })
  const categories = [...new Set(projects.map(p => p.category).filter(Boolean))]
  const filters = ['All work', ...categories.filter(name => name !== 'Source footage')]
  if (categories.includes('Source footage')) filters.push('Source footage')
  function renderProjects() {
    const grid = byId('project-grid')
    grid.classList.toggle('ai-project-grid', currentFilter === 'AI Work')
    const visible = projects.filter(p => currentFilter === 'All work' ? !p.sourceFootage : p.category === currentFilter)
    const cards = visible.map(item => ({item, source: false}))
    if (currentFilter === 'Source footage') {
      for (const item of projects.filter(p => p.rushes?.length)) cards.push({item, source: true})
    }
    grid.replaceChildren(...cards.map(({item, source}) => {
      const title = source ? item.title + ' / Source footage' : item.title
      const poster = source ? item.rushes[0].poster : item.poster
      const card = make('article','project')
      const play = make('button','tile')
      play.setAttribute('aria-label','Play '+title)
      if (poster) play.append(thumbnail(poster))
      const disc = make('span','tile-play')
      disc.append(make('span','play-icon'))
      play.append(disc)
      play.addEventListener('click',()=>source ? compareFilm(item) : openViewer(item))
      const meta = make('p','project-meta')
      meta.append(make('span','',source ? 'Source footage' : item.category),make('span','',[item.demo ? 'Demo' : '',source ? item.rushes.length + ' takes' : item.duration].filter(Boolean).join(' / ')))
      card.append(play,meta,make('h3','',title))
      if (!source && item.description) card.append(make('p','project-note',item.description))
      if (item.sourceTracks && !source) card.classList.add('ai-film')
      return card
    }))
    for (const button of byId('filters').children) button.setAttribute('aria-pressed',String(button.textContent === currentFilter))
  }
  byId('filters').replaceChildren(...filters.map(name => {
    const button = make('button','',name)
    button.addEventListener('click',()=>{currentFilter=name;renderProjects()})
    return button
  }))
  renderProjects()
  if (aiPreview) window.addEventListener('load', () => byId('filters').scrollIntoView({block: 'start', behavior: 'instant'}), {once:true})
  const services = data.services || []
  byId('exp-fact').textContent = profile.experienceLabel || ''
  byId('exp-fact').hidden = !profile.experienceLabel
  const films = projects.filter(item => !item.sourceFootage && !item.demo)
  byId('focus-fact').textContent = films.length + (films.length === 1 ? ' finished edit' : ' finished edits')
  byId('focus-fact').hidden = !films.length
  const serviceIcons = ['motion','reels','ad','cinema']
  byId('service-list').replaceChildren(...services.map((service,index) => {
    const glyph = serviceIcons[index%serviceIcons.length]
    const name = service.title
    const detail = service.description
    const card = make('article','service')
    const symbol = make('span');symbol.append(icon(glyph))
    card.append(symbol,make('h3','',name),make('p','',detail))
    return card
  }))
  function row(item) {
    const itemRow = make('div','timeline-row')
    const main = make('div')
    main.append(make('h3','',item.title), make('small','',item.organization || ''))
    itemRow.append(make('span','period',item.period || ''),main,make('p','',item.description || ''))
    return itemRow
  }
  const timeline = byId('timeline')
  const allExperience = data.experience || []
  let expanded = false
  function renderExperience() {
    timeline.replaceChildren(...(expanded ? allExperience : allExperience.slice(0,3)).map(row))
    const toggle = byId('experience-toggle')
    toggle.hidden = allExperience.length <= 3
    toggle.setAttribute('aria-expanded',String(expanded))
    toggle.textContent = expanded ? 'Show less' : 'View full background'
  }
  byId('experience-toggle').addEventListener('click',()=>{expanded=!expanded;renderExperience()})
  renderExperience()
  byId('honors').hidden = !(data.honors?.length)
  byId('honors-list').replaceChildren(...(data.honors || []).map(row))
  if (data.honors?.length) {
    const credentialLink = byId('credential-link')
    credentialLink.hidden = !/^https?:\/\//i.test(profile.linkedin || '')
    if (!credentialLink.hidden) credentialLink.href = profile.linkedin
    const a = make('a','','Credentials');a.href='#honors'
    document.querySelector('.nav-pill').insertBefore(a,document.querySelector('.nav-pill a[href="#gallery"]'))
  }
  byId('stills').replaceChildren(...(data.gallery || []).map(item => {
    const fig = make('figure')
    const button = make('button','still')
    button.setAttribute('aria-label','View '+item.title)
    button.append(thumbnail(item.image,item.alt || item.title))
    button.addEventListener('click',()=>openViewer(item,true))
    fig.append(button, make('figcaption','',item.title))
    return fig
  }))
  for (const [id,records] of [['gallery',data.gallery],['experience',data.experience],['services',services]]) {
    if (!records?.length) {
      byId(id).hidden = true
      document.querySelector('.nav-pill a[href="#'+id+'"]')?.remove()
    }
  }

  function dockItem(label,glyph,href,action) {
    const el = make(href ? 'a' : 'button',glyph==='edit' ? 'studio-link':'')
    el.setAttribute('aria-label',label)
    if (href) el.href = href
    if (action) el.addEventListener('click',action)
    el.append(icon(glyph))
    return el
  }
  const dock = byId('dock')
  dock.append(dockItem('Watch showreel','play','',playReel),dockItem('Selected work','grid','#work'))
  if (email) dock.append(dockItem('Email','mail','mailto:'+email))
  const contactSocials = byId('contact-socials')
  for (const [key,label] of [['instagram','Instagram'],['youtube','YouTube'],['linkedin','LinkedIn']]) {
    if (!/^https?:\/\//i.test(profile[key] || '')) continue
    const link = dockItem(label,key,profile[key])
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    dock.append(link)
    if (contactSocials) {
      const visible = link.cloneNode(true)
      visible.append(document.createTextNode(label))
      contactSocials.append(visible)
    }
  }
  const mobile = byId('mobile-nav')
  const nav = document.querySelector('.nav-pill')
  mobile.replaceChildren(...Array.from(nav.children,a=>a.cloneNode(true)))
  const navToggle = byId('nav-toggle')
  function closeNav() { mobile.hidden=true;navToggle.setAttribute('aria-expanded','false') }
  navToggle.addEventListener('click',()=>{mobile.hidden=!mobile.hidden;navToggle.setAttribute('aria-expanded',String(!mobile.hidden))})
  mobile.addEventListener('click',closeNav)
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobile.hidden) {
      closeNav()
      navToggle.focus()
    }
  })
  const compactHeader = window.matchMedia('(max-width: 960px)')
  compactHeader.addEventListener('change', () => {
    if (!compactHeader.matches) closeNav()
  })
  const anchors = Array.from(nav.children)
  const sections = anchors.map(a=>document.querySelector(a.hash))
  const menuLinks = [...anchors, ...mobile.children]
  let scheduled = false
  function updateNav() {
    scheduled = false
    const current = sections.filter(section => section.getBoundingClientRect().top < innerHeight*.45).at(-1) || sections[0]
    for (const link of menuLinks) {
      const active = link.hash === '#' + current.id
      link.classList.toggle('active', active)
      if (active) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
    byId('mast').classList.toggle('scrolled',scrollY>100)
  }
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateNav)}},{passive:true})
  updateNav()
})()
