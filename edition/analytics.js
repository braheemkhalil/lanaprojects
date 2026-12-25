(() => {
  const id = 'G-0HXVGFQT9V'
  const key = 'lana_analytics_v1'
  const live = location.hostname === 'lanaprojects.pages.dev'
  const root = document.documentElement
  const settings = document.createElement('button')
  settings.type = 'button'
  settings.className = 'privacy-settings'
  document.querySelector('.signature-base').append(settings)
  const panel = document.createElement('aside')
  panel.className = 'privacy-choice'
  panel.innerHTML = '<p></p><div><button type="button"></button><button type="button"></button></div>'
  document.body.append(panel)
  const [yes,no] = panel.querySelectorAll('button')
  let loaded = false, enabled = false
  function translate() {
    const ar = root.lang === 'ar'
    settings.textContent = ar ? 'إعدادات ملفات تعريف الارتباط' : 'Cookie settings'
    panel.setAttribute('aria-label', settings.textContent)
    panel.querySelector('p').textContent = ar
      ? 'هل تسمح بملفات تعريف الارتباط من Google Analytics لفهم مصادر الزيارات والصفحات التي تزورونها وكيفية التواصل معنا؟ يمكنكم تغيير اختياركم في أسفل الصفحة.'
      : 'May we use Google Analytics cookies to understand how visitors find us, which homes they explore and how they contact us? You can change your choice in the footer.'
    yes.textContent = ar ? 'السماح بالتحليلات' : 'Allow analytics'
    no.textContent = ar ? 'الضرورية فقط' : 'Essential only'
  }
  translate()
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']})
  function tag(){ window.dataLayer.push(arguments) }
  function apply(choice) {
    panel.hidden = !!choice
    enabled = live && choice === 'allow'
    window['ga-disable-'+id] = !enabled
    if (!enabled) {
      if (choice === 'deny') {
        for (const cookie of ['_ga','_ga_'+id.slice(2)]) {
          document.cookie = cookie+'=; Max-Age=0; Path=/'
          document.cookie = cookie+'=; Max-Age=0; Path=/; Domain='+location.hostname
        }
      }
      return
    }
    if (loaded) return
    loaded = true
    window.dataLayer = window.dataLayer || []
    // Set safe URLs globally before Google initializes its automatic events.
    const page_location = location.origin+location.pathname
    const page_referrer = document.referrer ? new URL(document.referrer).origin+'/' : ''
    tag('set',{page_location,page_referrer})
    tag('js',new Date())
    tag('config',id,{
      page_location,page_referrer,
      cookie_domain:location.hostname,
      allow_google_signals:false,allow_ad_personalization_signals:false
    })
    const script = document.createElement('script')
    script.async = true
    script.referrerPolicy = 'origin'
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+id
    document.head.append(script)
  }
  function choose(choice) {
    try { localStorage.setItem(key,choice) } catch {}
    apply(choice)
    if (reopened) settings.focus({preventScroll:true})
  }
  let reopened = false
  settings.onclick = () => { reopened = true; panel.hidden = false; yes.focus({preventScroll:true}) }
  yes.onclick = () => choose('allow')
  no.onclick = () => choose('deny')
  function sync() {
    let choice
    try { choice = localStorage.getItem(key) } catch {}
    apply(choice)
  }
  sync()
  window.addEventListener('pageshow',sync)
  window.addEventListener('storage',e=>{ if (!e.key || e.key===key) sync() })
  function track(name,params={}) {
    if (enabled) tag('event',name,{send_to:id,...params})
  }
  document.addEventListener('lana-inquiry-sent',()=>track('generate_lead'))
  document.addEventListener('click',e=>{
    const a = e.target.closest('a[href]')
    if (!enabled || !a) return
    const finder = a.closest('#finder')
    if (a.hostname === 'wa.me') {
      track('whatsapp_click',{contact_source:finder?'finder':a.closest('footer')?'footer':'page'})
      if (finder) track(finder.querySelector('input[value="rent"]:checked')?'finder_rent_click':'finder_buy_click')
    } else if (a.protocol === 'tel:') track('call_click')
    else if (a.origin === location.origin) {
      const intent = new URL(a.href).searchParams.get('intent')
      if (intent === 'Schedule Viewing') track('viewing_click')
      if (intent === 'Request Availability') track('availability_click')
    }
  },true)
})()
