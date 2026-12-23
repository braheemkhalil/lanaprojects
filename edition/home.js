const film = document.querySelector('.architecture video')
const motion = document.querySelector('.motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let visible = false
let paused = false

function syncPlayback() {
  if (reduced.matches || navigator.connection?.saveData) {
    film.pause()
    motion.hidden = true
    return
  }
  if (paused || !visible || document.hidden) {
    film.pause()
    return
  }
  film.play().catch(() => { /* Keep the poster when autoplay is unavailable. */ })
}
function updateControl() {
  const ar = document.documentElement.lang === 'ar'
  film.parentElement.classList.toggle('playing', !film.paused)
  motion.classList.toggle('paused', film.paused)
  motion.setAttribute('aria-label', film.paused
    ? (ar ? 'تشغيل الفيديو' : 'Play architectural film')
    : (ar ? 'إيقاف الفيديو مؤقتًا' : 'Pause architectural film'))
}
motion.addEventListener('click', () => {
  paused = !film.paused
  syncPlayback()
})
film.addEventListener('playing', () => {
  motion.hidden = false
  updateControl()
})
film.addEventListener('pause', updateControl)
new MutationObserver(updateControl).observe(document.documentElement, {attributes:true, attributeFilter:['lang']})
reduced.addEventListener('change', syncPlayback)
document.addEventListener('visibilitychange', syncPlayback)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  syncPlayback()
}).observe(film)

new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('past-cover', !entry.isIntersecting)
}).observe(document.querySelector('.cover'))
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (!mobileNav.hidden) burger.click()
  if (waPanel.classList.contains('open')) document.getElementById('waFab').click()
})
