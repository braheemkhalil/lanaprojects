// Preserve form entries and gallery state when switching between language URLs.
function syncLanguageURL(lang) {
  const links = [...document.querySelectorAll('link[hreflang]')]
  const target = links.find(el=>el.hreflang === lang)
  if (!target || !/^\/(?:index(?:\.html)?|ar|(?:ar-)?lana-(?:villa|signature-building|residences))?(?:\.html)?$/.test(location.pathname)) return
  const path = new URL(target.href).pathname
  const params = new URLSearchParams(location.search)
  params.delete('lang')
  history.replaceState(history.state,'',path+(params.size?'?'+params:'')+location.hash)
  document.querySelector('link[rel=canonical]').href = target.href
  const meta = document.querySelector('meta[name=description]')
  document.title = target.dataset.title
  meta.content = target.dataset.description
  document.querySelectorAll('a[href^="/"]').forEach(link=>{
    const url=new URL(link.href)
    if(!/^\/(?:ar|(?:ar-)?lana-(?:villa|signature-building|residences))?$/.test(url.pathname)) return
    const name=url.pathname.slice(1).replace(/^ar(?:-|$)/,'')
    link.setAttribute('href','/'+(lang==='ar'?(name?'ar-':'ar'):'')+name+url.search+url.hash)
  })
}
