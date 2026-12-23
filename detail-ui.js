// The cover, gallery and full-size viewer share one photograph sequence.
(() => {
  const menu = document.querySelector('#mobileNav')
  const burger = document.querySelector('.burger')
  function setMenu(open) {
    menu.hidden = !open
    burger.setAttribute('aria-expanded', String(open))
  }
  burger.addEventListener('click', () => setMenu(menu.hidden))
  document.addEventListener('click', event => {
    if (!event.target.closest('.burger, [data-lang-toggle]')) setMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      setMenu(false)
      burger.focus()
    }
  })

  const plates = [...document.querySelectorAll('.plate')]
  const cover = document.querySelector('.enlarge img')
  const number = document.querySelector('.film b')
  const viewer = document.createElement('dialog')
  viewer.className = 'viewer'
  viewer.dir = 'ltr'
  viewer.dataset.i18nAria = 'photo.gallery'
  viewer.innerHTML = `
    <button class="dismiss" data-i18n-aria="photo.close" autofocus>×</button>
    <button data-move="-1" data-i18n-aria="photo.prev">‹</button>
    <img alt="">
    <button data-move="1" data-i18n-aria="photo.next">›</button>
    <output></output>`
  document.body.append(viewer)
  window.__lanaApplyI18n()
  let current = 0
  let enlarged = 0
  const format = value => String(value).padStart(2, '0')
  function show(index, full = viewer.open) {
    const i = (index + plates.length) % plates.length
    const source = plates[i].querySelector('img')
    const image = full ? viewer.querySelector('img') : cover
    image.alt = source.alt
    image.src = source.src
    if (full) {
      enlarged = i
      viewer.querySelector('output').value = format(i + 1) + ' / ' + format(plates.length)
    } else {
      current = i
      number.textContent = format(i + 1)
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        image.animate([{opacity: .6}, {opacity: 1}], {duration: 320})
      }
    }
  }
  function open(index) {
    show(index, true)
    viewer.showModal()
  }
  plates.forEach((plate, i) => plate.addEventListener('click', () => open(i)))
  document.querySelector('.enlarge').addEventListener('click', () => open(current))
  viewer.querySelector('.dismiss').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close()
  })
  function move(step) {
    show((viewer.open ? enlarged : current) + step)
  }
  document.querySelectorAll('[data-move]').forEach(button => {
    button.addEventListener('click', () => move(Number(button.dataset.move)))
  })
  for (const region of [viewer, document.querySelector('.photograph')]) {
    region.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    })
    let start
    region.addEventListener('touchstart', event => {start = event.touches[0]}, {passive:true})
    region.addEventListener('touchend', event => {
      const end = event.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) move(dx < 0 ? 1 : -1)
    })
  }
})()
