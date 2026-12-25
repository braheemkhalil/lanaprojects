(() => {
  const film = document.querySelector('.coastal-scene video')
  const toggle = document.querySelector('.coastal-scene button')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ar = () => document.documentElement.lang === 'ar'
  let inView = false
  let manual = null
  function label() {
    toggle.classList.toggle('paused', film.paused)
    toggle.setAttribute('aria-label', film.paused
      ? (ar() ? 'تشغيل مشهد الساحل' : 'Play coastal film')
      : (ar() ? 'إيقاف مشهد الساحل مؤقتاً' : 'Pause coastal film'))
  }
  function playback() {
    const play = manual ?? (!reduced.matches && !navigator.connection?.saveData)
    if (inView && !document.hidden && play) film.play().catch(label)
    else film.pause()
  }
  toggle.hidden = false
  toggle.onclick = () => { manual = film.paused; playback() }
  film.onplay = film.onpause = label
  reduced.onchange = () => { manual = null; playback() }
  document.addEventListener('visibilitychange',playback)
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    playback()
  }).observe(film)

  const map = document.querySelector('#area-map')
  const caption = document.querySelector('.guide-caption')
  const places = document.querySelectorAll('.guide-index button')
  let selected = places[0]
  function updateLabels() {
    const name = selected.querySelector('[data-i18n]').textContent
    const note = selected.dataset.place === 'school'
      ? (ar() ? ' — منطقة اللوبية، الموقع تقريبي' : ' — Loubieh area, approximate location') : ''
    caption.textContent = name + note
    map.title = (ar() ? 'خريطة ' : 'Map of ') + caption.textContent
    label()
  }
  places.forEach(button => button.addEventListener('click', () => {
    if (selected !== button) {
      selected.setAttribute('aria-pressed','false')
      selected = button
      selected.setAttribute('aria-pressed','true')
      const {point,zoom} = selected.dataset
      const mode = selected.dataset.place === 'school' ? 'll=' : 'q='
      map.src = 'https://maps.google.com/maps?' + mode + point + '&z=' + zoom + '&output=embed'
      updateLabels()
    }
    const bounds = map.parentElement.getBoundingClientRect()
    if (matchMedia('(max-width:850px)').matches || bounds.bottom > innerHeight || bounds.top < 0) {
      map.parentElement.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
    }
  }))
  document.addEventListener('lana-language',updateLabels)
  updateLabels()
})()
