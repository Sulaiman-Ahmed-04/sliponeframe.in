/* Progressive motion for Slip One Frame. No dependencies or changes to project data. */
(() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)')
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n))
  const svg = (name, properties) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name)
    for (const [key, value] of Object.entries(properties)) element.setAttribute(key, value)
    return element
  }

  // Only request another frame while an effect has somewhere to move.
  function ticker(draw, signal) {
    let frame = 0, previous = 0
    function step(now) {
      const dt = previous ? clamp((now - previous) / 1000, .001, .032) : 1 / 60
      frame = 0
      previous = now
      if (draw(dt)) wake()
      else previous = 0
    }
    function wake() {
      if (!frame && !signal.aborted) frame = requestAnimationFrame(step)
    }
    signal.addEventListener('abort', () => cancelAnimationFrame(frame))
    return wake
  }

  function reveals(signal) {
    if (!window.IntersectionObserver) return
    const targets = '.section-head h2, #about-title, .contact h2, .reel-rail, .service, .project, .stills figure, .timeline-row, .tool-list span, .contact-actions'
    const observer = new IntersectionObserver(entries => {
      const groups = new Map()
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target
        observer.unobserve(el)
        const group = el.parentElement
        const index = groups.get(group) || 0
        groups.set(group, index + 1)
        el.style.setProperty('--sof-delay', Math.min(index, 4) * 58 + 'ms')
        el.classList.add('sof-seen')
      }
    }, { rootMargin: '0px 0px -3% 0px' })
    document.querySelectorAll(targets).forEach(el => observer.observe(el))
    // Filters and the background toggle rebuild their rows.
    const updates = new MutationObserver(records => {
      for (const record of records) {
        for (const el of record.removedNodes) if (el.nodeType === 1) observer.unobserve(el)
        for (const el of record.addedNodes) {
          if (el.nodeType !== 1 || !el.matches(targets)) continue
          if (el.matches('.timeline-row:nth-child(-n+3)')) continue
          observer.observe(el)
        }
      }
    })
    for (const el of [$('#project-grid'), $('#timeline')]) updates.observe(el, { childList: true })
    signal.addEventListener('abort', () => {
      observer.disconnect()
      updates.disconnect()
      document.querySelectorAll('.sof-seen').forEach(el => {
        el.classList.remove('sof-seen')
        el.style.removeProperty('--sof-delay')
      })
    })
  }

  function portrait(signal) {
    const original = $('#about-portrait')
    // A new Studio headshot must never reveal a different person's face.
    if (!original || original.src !== new URL('assets/sulaiman-portrait.webp', document.baseURI).href) return
    const panel = original.parentElement
    const lens = document.createElement('button')
    lens.className = 'sof-lens'
    lens.type = 'button'
    lens.setAttribute('aria-label', 'Reveal the alternate portrait of Sulaiman Ahmed')
    const exposure = new Image()
    exposure.alt = ''
    exposure.draggable = false
    exposure.decoding = 'async'
    exposure.onload = () => {
      if (!signal.aborted && exposure.naturalWidth) panel.append(lens)
    }
    lens.append(exposure)
    exposure.src = 'assets/motion-portrait.webp'

    let x = 0, y = 0, radius = 0, tx = 0, ty = 0, size = 0, timer
    const wake = ticker(dt => {
      const ease = 1 - Math.exp(-28 * dt)
      x += (tx - x) * ease
      y += (ty - y) * ease
      radius += (size - radius) * (1 - Math.exp(-18 * dt))
      if (Math.abs(size - radius) < .15) radius = size
      lens.style.setProperty('--lx', x + 'px')
      lens.style.setProperty('--ly', y + 'px')
      lens.style.setProperty('--radius', radius + 'px')
      lens.style.setProperty('--lit', Math.min(1, radius / 35))
      return radius !== size || (size > 0 && Math.abs(x - tx) + Math.abs(y - ty) > .25)
    }, signal)

    function show(event) {
      clearTimeout(timer)
      const box = lens.getBoundingClientRect()
      tx = event ? event.clientX - box.left : box.width * .45
      ty = event ? event.clientY - box.top : box.height * .34
      if (event?.pointerType === 'touch') ty = Math.max(35, ty - 25)
      if (!radius) { x = tx; y = ty }
      size = clamp(box.width * .235, 72, 134)
      wake()
    }
    function hide() { clearTimeout(timer); size = 0; wake() }
    function linger() { clearTimeout(timer); timer = setTimeout(hide, 1350) }
    for (const type of ['pointerdown', 'pointermove', 'pointerenter']) {
      lens.addEventListener(type, show, { signal, passive: true })
    }
    lens.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') linger() }, { signal })
    lens.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hide() }, { signal })
    lens.addEventListener('pointercancel', hide, { signal })
    lens.addEventListener('focus', () => { if (lens.matches(':focus-visible')) show() }, { signal })
    lens.addEventListener('blur', hide, { signal })
    lens.addEventListener('click', e => {
      if (!e.detail) { show(); linger() }
    }, { signal })
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      exposure.onload = null
      lens.remove()
    })
  }

  // pass-motion.js still controls the pivot, swing, pointer capture and Enter.
  // Add a second spring at the clasp, with the straps bending as they take load.
  function flexiblePass(signal) {
    const rig = $('#pendulum'), card = $('#id-card')
    const straps = $('.straps'), clasp = $('.metal'), area = $('.badge-area')
    if (!rig || !card || !straps || !clasp) return
    const ribbon = svg('svg', { class: 'sof-ribbon', 'aria-hidden': true })
    const bands = [-1, 1].map(side => {
      const path = svg('path', { id: side > 0 ? 'sof-front' : 'sof-back', fill: 'none' })
      ribbon.append(path)
      const edges = [side > 0 ? '#9b535b' : '#562a30', side > 0 ? '#211215' : '#110c0e', '#a773762e']
      const strokes = edges.map((stroke, i) => {
        const use = svg('use', { href: '#' + path.id, stroke, 'stroke-dasharray': i === 2 ? '1 3' : 'none' })
        ribbon.append(use)
        return use
      })
      return { side, path, strokes }
    })
    straps.append(ribbon)

    let width, height, length, thin, drag, angle, lastAngle
    let dx = 0, dy = 0, vx = 0, vy = 0, roll = 0, spin = 0
    const readAngle = () => {
      const m = new DOMMatrixReadOnly(getComputedStyle(rig).transform)
      return Math.atan2(m.b, m.a)
    }
    function measure() {
      width = straps.clientWidth
      height = straps.clientHeight
      length = card.offsetTop + card.offsetHeight / 2
      thin = $('.strap.front').offsetWidth
      for (const band of bands) {
        band.strokes.forEach((stroke, i) => stroke.setAttribute('stroke-width', thin - i * 2))
      }
    }
    function clear() {
      area.classList.remove('sof-pulling')
      rig.classList.remove('sof-flex')
      card.style.removeProperty('transform')
      card.style.removeProperty('translate')
      clasp.style.removeProperty('translate')
    }
    function paint() {
      const shift = dx.toFixed(2) + 'px ' + dy.toFixed(2) + 'px'
      card.style.translate = clasp.style.translate = shift
      const yaw = clamp(-vx * .012 - dx * .025, -19, 19)
      card.style.transform = 'perspective(900px) rotate(' + roll + 'deg) rotateY(' + yaw + 'deg)'
      const endX = width / 2 + dx, endY = height + dy + 2
      const bend = clamp(-vx * .033 - spin * .15, -width * .31, width * .31)
      for (const { side, path } of bands) {
        const start = width / 2 + side * height * .127
        const mid = (start + endX) / 2 + bend
        path.setAttribute('d', 'M' + start + ' -6 Q' + mid + ' ' + endY * .52 + ' ' + endX + ' ' + endY)
      }
    }
    const wake = ticker(dt => {
      angle = readAngle()
      const angularVelocity = clamp((angle - lastAngle) / dt, -4, 4)
      lastAngle = angle
      if (drag) {
        // Convert the residual pull into the rotating rig's local coordinates.
        const x = drag.x - drag.startX - length * (Math.sin(drag.initial) - Math.sin(angle))
        const y = drag.y - drag.startY - length * (Math.cos(angle) - Math.cos(drag.initial))
        const limit = Math.min(innerWidth * .45, width * 2.75)
        const targetX = clamp(x * Math.cos(angle) + y * Math.sin(angle), -limit, limit)
        const targetY = clamp(y * Math.cos(angle) - x * Math.sin(angle), -height * .66, height * .95)
        vx = clamp((targetX - dx) / dt, -950, 950)
        vy = clamp((targetY - dy) / dt, -750, 750)
        dx = targetX
        dy = targetY
      } else {
        vx += (-dx * 87 - vx * 8) * dt
        vy += (-dy * 143 - vy * 11) * dt
        dx += vx * dt
        dy += vy * dt
      }
      const targetRoll = clamp(-dx * .075 - angularVelocity * 4, -23, 23)
      spin += ((targetRoll - roll) * 94 - spin * 8) * dt
      roll = clamp(roll + spin * dt, -28, 28)
      if (!drag && Math.abs(dx) + Math.abs(dy) + Math.abs(roll) < .18 &&
          Math.abs(vx) + Math.abs(vy) + Math.abs(spin) < 1.1 && Math.abs(angularVelocity) < .03) {
        dx = dy = roll = spin = vx = vy = 0
        clear()
        return false
      }
      paint()
      return !drag || Math.abs(spin) > .15 || Math.abs(targetRoll - roll) > .05 || Math.abs(vx) + Math.abs(vy) > 0
    }, signal)

    function start(impulse) {
      measure()
      lastAngle = readAngle()
      spin += impulse
      rig.classList.add('sof-flex')
      wake()
    }
    card.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return
      start(0)
      area.classList.add('sof-pulling')
      drag = { id: e.pointerId, initial: lastAngle, x: e.clientX, y: e.clientY,
        startX: e.clientX - dx, startY: e.clientY - dy }
    }, { signal })
    card.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return
      drag.x = e.clientX
      drag.y = e.clientY
      wake()
    }, { signal })
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return
      drag = null
      spin += clamp(-vx * .08, -68, 68)
      wake()
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      card.addEventListener(type, release, { signal })
    }
    card.addEventListener('click', e => { if (e.detail === 0) start(-64) }, { signal })
    window.addEventListener('resize', measure, { signal, passive: true })
    if (window.ResizeObserver) {
      const size = new ResizeObserver(measure)
      size.observe(straps)
      signal.addEventListener('abort', () => size.disconnect())
    }
    signal.addEventListener('abort', () => { clear(); ribbon.remove() })
    if (!scrollY && !location.hash) start(innerWidth < 620 ? -38 : -96)
  }

  // Fine elastic filaments catch the cursor as it leaves a red button.
  // Nothing in this overlay participates in hit testing or traps a click.
  function threads(signal) {
    const layer = svg('svg', { class: 'sof-thread', 'aria-hidden': true })
    const paths = ['#ff435b', '#ffa2ac', '#e72842'].map((stroke, i) => {
      const path = svg('path', { stroke, 'stroke-width': [1.7, .9, 1.1][i] })
      layer.append(path)
      return path
    })
    document.body.append(layer)
    let button, x, y, tailX, tailY, released = false
    function clear() {
      button = null
      layer.style.opacity = 0
    }
    const wake = ticker(dt => {
      if (!button) return false
      const box = button.getBoundingClientRect()
      const ax = clamp(x, box.left + 5, box.right - 5)
      const ay = clamp(y, box.top + 3, box.bottom - 3)
      const distance = Math.hypot(x - ax, y - ay)
      const reach = button.id === 'email-cta' ? 152 : 95
      if (distance > reach) {
        if (!Number(layer.style.opacity)) { clear(); return false }
        released = true
      }
      if (distance < 6) {
        layer.style.opacity = 0
        tailX = x
        tailY = y
        return false
      }
      const tx = released ? ax : x, ty = released ? ay : y
      const easing = 1 - Math.exp(-(released ? 23 : 42) * dt)
      tailX += (tx - tailX) * easing
      tailY += (ty - tailY) * easing
      const length = Math.hypot(tailX - ax, tailY - ay)
      if (released && length < 1) { clear(); return false }
      const dx = (tailX - ax) / Math.max(1, length)
      const dy = (tailY - ay) / Math.max(1, length)
      const bend = clamp(((tx - tailX) * dy - (ty - tailY) * dx) * .85, -24, 24)
      const spread = clamp(length * .22, 2, 11)
      const sag = Math.min(18, length * .25)
      paths.forEach((path, i) => {
        const strand = i - 1
        const sx = clamp(ax - dy * spread * strand, box.left + 4, box.right - 4)
        const sy = clamp(ay + dx * spread * strand, box.top + 3, box.bottom - 3)
        const curve = bend + spread * strand
        const x1 = sx + dx * length * .26 - dy * curve
        const y1 = sy + dy * length * .26 + dx * curve + sag
        const x2 = tailX - dx * length * .26 - dy * curve * .46
        const y2 = tailY - dy * length * .26 + dx * curve * .46 - sag * .6
        path.setAttribute('d', 'M' + sx + ' ' + sy + ' C' + [x1, y1, x2, y2, tailX, tailY].join(' '))
      })
      layer.style.opacity = clamp((length - 3) / 16, 0, .94)
      return released || Math.abs(tx - tailX) + Math.abs(ty - tailY) > .3
    }, signal)
    signal.addEventListener('abort', () => layer.remove())
    return {
      clear,
      retract() {
        if (!button || !Number(layer.style.opacity)) return
        released = true
        wake()
      },
      move(target, px, py) {
        if (target?.classList.contains('red')) {
          button = target
          released = false
          tailX = px
          tailY = py
        }
        if (!button || released) return
        x = px
        y = py
        wake()
      }
    }
  }

  function pointerEffects(signal) {
    const thread = threads(signal)
    const ring = document.createElement('div')
    ring.className = 'sof-cursor'
    ring.setAttribute('aria-hidden', 'true')
    document.body.append(ring)
    const track = $('.reel-track')
    let card, magnet, timer, target, x, y, px, py, dirty = false

    function release() {
      if (card) {
        card.classList.remove('sof-tilt')
        for (const key of ['--rx', '--ry', '--mx', '--my']) card.style.removeProperty(key)
        card = null
      }
      if (magnet) { magnet.style.removeProperty('translate'); magnet = null }
      track?.style.removeProperty('--sof-scrub')
    }
    function reset() {
      dirty = false
      clearTimeout(timer)
      ring.classList.remove('sof-on')
      px = undefined
      release()
      thread.clear()
    }
    function point() {
      const next = target.closest('.tile, .still, .service')
      const button = target.closest('.button, .header-contact')
      if (next !== card || button !== magnet) release()
      card = next
      magnet = button
      if (card) {
        const box = card.getBoundingClientRect()
        const u = clamp((x - box.left) / box.width, 0, 1)
        const v = clamp((y - box.top) / box.height, 0, 1)
        card.style.setProperty('--mx', u * 100 + '%')
        card.style.setProperty('--my', v * 100 + '%')
        card.style.setProperty('--rx', (0.5 - v) * 7 + 'deg')
        card.style.setProperty('--ry', (u - 0.5) * 8 + 'deg')
        card.classList.add('sof-tilt')
      }
      if (magnet) {
        const box = magnet.getBoundingClientRect()
        const dx = clamp((x - box.left - box.width / 2) * .085, -7, 7)
        const dy = clamp((y - box.top - box.height / 2) * .14, -4, 4)
        magnet.style.translate = dx + 'px ' + dy + 'px'
      }
      thread.move(magnet, x, y)
      if (track?.contains(target)) {
        const box = track.getBoundingClientRect()
        const offset = clamp(x - box.left, 4, box.width - 4) - box.width * .18
        track.style.setProperty('--sof-scrub', offset + 'px')
      } else track?.style.removeProperty('--sof-scrub')
      ring.classList.toggle('sof-hot', !!target.closest('a, button, .service'))
      ring.classList.toggle('sof-on', !target.closest('.sof-lens, #viewer, select'))
    }
    const wake = ticker(dt => {
      if (px == null) return false
      if (dirty) { dirty = false; point() }
      const follow = 1 - Math.exp(-25 * dt)
      px += (x - px) * follow
      py += (y - py) * follow
      ring.style.translate = (px - 12.5) + 'px ' + (py - 12.5) + 'px'
      return Math.abs(px - x) + Math.abs(py - y) > .3
    }, signal)
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !e.isPrimary) { reset(); return }
      x = e.clientX
      y = e.clientY
      if (px == null) { px = x; py = y }
      target = e.target
      dirty = true
      clearTimeout(timer)
      timer = setTimeout(() => {
        ring.classList.remove('sof-on')
        thread.retract()
      }, 1400)
      wake()
    }, { signal, passive: true })
    document.documentElement.addEventListener('pointerleave', reset, { signal })
    document.addEventListener('pointercancel', reset, { signal })
    document.addEventListener('click', reset, { signal, capture: true })
    window.addEventListener('blur', reset, { signal })
    window.addEventListener('resize', reset, { signal, passive: true })
    window.addEventListener('scroll', reset, { signal, passive: true })
    signal.addEventListener('abort', () => { reset(); ring.remove() })
  }

  let animations, pointer
  function syncPreferences() {
    if (reduce.matches || !fine.matches) {
      pointer?.abort()
      pointer = null
    }
    if (reduce.matches) {
      animations?.abort()
      animations = null
      return
    }
    if (!animations) {
      animations = new AbortController()
      const { signal } = animations
      reveals(signal)
      portrait(signal)
      flexiblePass(signal)
    }
    if (fine.matches && !pointer) {
      pointer = new AbortController()
      pointerEffects(pointer.signal)
    }
  }
  function init() {
    reduce.addEventListener('change', syncPreferences)
    fine.addEventListener('change', syncPreferences)
    syncPreferences()
  }
  // Previewing an IndexedDB draft can finish after the deferred scripts.
  const dock = $('#dock')
  if (!dock || !window.AbortController || !window.DOMMatrixReadOnly) return
  if (dock.childElementCount) init()
  else {
    const ready = new MutationObserver(() => { ready.disconnect(); init() })
    ready.observe(dock, { childList: true })
  }
})()
