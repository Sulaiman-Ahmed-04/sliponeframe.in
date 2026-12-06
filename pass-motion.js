(() => {
  'use strict'
  const card = document.getElementById('id-card')
  const rig = document.getElementById('pendulum')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const portrait = document.getElementById('about-portrait')
  if (portrait && !reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      portrait.classList.add('portrait-in-view')
      observer.disconnect()
    }, {threshold: .2})
    observer.observe(portrait)
  }

  const restingAngle = 7
  let angle = restingAngle
  let speed = 0
  let animation = 0
  let previous = 0
  let drag

  function paint() {
    rig.style.transform = 'translateX(-50%) rotate('+angle.toFixed(2)+'deg)'
  }
  function integrate(time) {
    animation = 0
    const dt = Math.min((time - previous) / 1000, .033)
    previous = time
    speed += ((restingAngle-angle)*24 - speed*3.2)*dt
    angle += speed*dt
    if (Math.abs(angle-restingAngle)<.04 && Math.abs(speed)<.15) {
      angle=restingAngle
      paint()
      return
    }
    paint()
    animation = requestAnimationFrame(integrate)
  }
  function release(impulse) {
    if (reduced.matches) {
      angle=restingAngle;speed=0;paint()
      return
    }
    speed = impulse
    previous = performance.now()
    cancelAnimationFrame(animation)
    animation = requestAnimationFrame(integrate)
  }
  card.addEventListener('pointerdown',event => {
    if (event.button !== 0 || !event.isPrimary) return
    cancelAnimationFrame(animation)
    drag = {id:event.pointerId,startX:event.clientX,initial:angle,x:event.clientX,t:performance.now(),moved:false}
    card.setPointerCapture(event.pointerId)
  })
  card.addEventListener('pointermove',event => {
    if (!drag || drag.id!==event.pointerId) return
    const displacement = event.clientX - drag.startX
    const now = performance.now()
    speed = Math.max(-72,Math.min(72,-(event.clientX-drag.x)*100/Math.max(8,now-drag.t)))
    angle = Math.max(-22,Math.min(24,drag.initial-displacement*.095))
    drag.moved ||= Math.abs(displacement)>3
    drag.x=event.clientX
    drag.t=now
    paint()
  })
  function finish(event) {
    if (!drag || drag.id!==event.pointerId) return
    release(drag.moved ? speed : -28)
    drag=undefined
  }
  card.addEventListener('pointerup',finish)
  card.addEventListener('pointercancel',finish)
  card.addEventListener('lostpointercapture',finish)
  card.addEventListener('click',event => {if (event.detail===0) release(-36)})
  if (!reduced.matches) release(-20)
  else paint()
})()
