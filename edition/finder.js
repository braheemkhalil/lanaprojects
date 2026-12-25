(() => {
  const root = document.querySelector('#finder');
  const projects = [
    {name:'Lana Signature Building', page:'signature-building', photo:'ext.1stproject.jpeg', beds:1, outdoor:'garden',
      status:['Limited units','وحدات محدودة'], detail:['1–3 beds · 110–220 m² · Garden options','⁦1–3⁩ غرف نوم · ⁦110–220⁩ م² · خيار حديقة']},
    {name:'Lana Villa', page:'villa', photo:'villa_enhanced_2.png', villa:true, outdoor:'balcony',
      status:['For sale','للبيع'], detail:['3 floors · 70 m² per floor · Balconies','٣ طوابق · ٧٠ م² للطابق · شرفات']},
    {name:'Lana Residences', page:'residences', photo:'Futureproject1.jpg', beds:2,
      status:['Coming soon','قريباً'], detail:['2–3 beds · 110–220 m²','⁦2–3⁩ غرف نوم · ⁦110–220⁩ م²']}
  ];
  let ar, lastMessage = '';
  const pick = (en,arabic) => ar ? arabic : en;
  const budgets = {buy:'',rent:''};
  function render() {
    const old = root.querySelector('form');
    const saved = old ? Object.fromEntries(new FormData(old)) : {};
    ar = document.documentElement.lang === 'ar';
    const t = pick;
    const field = (name,label,options) => '<label><span>'+label+'</span><select name="'+name+'">'+
      Object.entries(options).map(([v,text])=>'<option value="'+v+'">'+text+'</option>').join('')+'</select></label>';
    const any = t('Any','الكل');
    root.innerHTML = `
      <div class="finder-input">
        <div class="section__label">${t('Property finder','اختيار العقار')}</div>
        <h2 id="finder-title">${t('Find your home','ابحث عن منزلك')}</h2>
        <form>
          <div class="finder-intent">
            <label><input type="radio" name="intent" value="buy" checked><span>${t('Buy','شراء')}</span></label>
            <label><input type="radio" name="intent" value="rent"><span>${t('Rent','إيجار')}</span></label>
          </div>
          <button type="reset">${t('Reset','إعادة ضبط')}</button>
          ${field('kind',t('Property','نوع العقار'),{'':any,flat:t('Apartment','شقة'),villa:t('Villa','فيلا')})}
          ${field('beds',t('Bedrooms','غرف النوم'),{'':any,one:'1',two:'2',three:'3',four:'4+'})}
          ${field('size',t('Minimum area','أدنى مساحة'),{'':any,...Object.fromEntries([110,150,180,200,220].map(n=>['s'+n,n+t(' m²',' م²')]))})}
          ${field('outdoor',t('Outdoor space','مساحة خارجية'),{'':any,garden:t('Garden','حديقة'),balcony:t('Balcony','شرفة')})}
          <label><span id="budget-title"></span><input name="budget" type="number" min="1" step="1" inputmode="numeric" placeholder="${t('Flexible','مرنة')}"></label>
          <label><span>${t('Preferred location','الموقع المفضّل')}</span><input name="place" maxlength="80" placeholder="${t('Loubieh','اللوبية')}"></label>
        </form>
      </div>
      <div class="finder-output">
        <div class="section__label" aria-live="polite"></div>
        <div class="finder-list"></div>
        <p></p>
        <div class="finder-actions"><a class="btn" target="_blank" rel="noopener">${t('Ask on WhatsApp','استفسر عبر واتساب')} <span aria-hidden="true">↗</span></a>
        <button type="button">${t('Request details','اطلب التفاصيل')}</button></div>
      </div>`;
    const form = root.querySelector('form'), fields = form.elements;
    for (const [k,v] of Object.entries(saved)) fields[k].value = v;
    const list = root.querySelector('.finder-list');
    const whatsapp = root.querySelector('.finder-actions a');
    let message;
    function update() {
      const rent = fields.intent.value === 'rent';
      const budgetTitle = rent ? t('Monthly rent ($)','الإيجار الشهري ($)') : t('Purchase budget ($)','ميزانية الشراء ($)');
      root.querySelector('#budget-title').textContent = budgetTitle;
      const beds = fields.beds.selectedIndex, size = Number(fields.size.value.slice(1));
      const matches = projects.filter(p => {
        if (p.villa && rent) return false;
        if (fields.kind.value && fields.kind.value !== (p.villa?'villa':'flat')) return false;
        if (fields.outdoor.value && fields.outdoor.value !== p.outdoor) return false;
        if (!p.villa && beds && (beds < p.beds || beds > 3)) return false;
        return size <= (p.villa ? 3*70 : 220);
      });
      const n = matches.length;
      root.querySelector('.finder-output .section__label').textContent =
        n ? t(n===1?'1 project to explore':n+' projects to explore', ['','مشروع واحد','مشروعان','٣ مشاريع'][n])
          : t('No listed match','لا توجد نتائج مطابقة');
      list.innerHTML = matches.map(p=>`<a href="/${ar?"ar-":""}lana-${p.page}">
        <img loading="lazy" src="Photos/${p.photo}" alt="">
        <span><small>${t(...p.status)}</small><b dir="ltr">${p.name}</b>${t(...p.detail)}
        ${p.villa && beds ? '<small>'+t('Bedroom count to confirm','عدد غرف النوم بحاجة إلى تأكيد')+'</small>':''}</span>
        <span aria-hidden="true">↗</span></a>`).join('');
      root.querySelector('.finder-output p').textContent = n ?
        t('Budget and location go with your inquiry. We’ll confirm prices, layouts and availability.',
          'نرسل ميزانيتك والموقع المفضّل مع طلبك، ونؤكد لك الأسعار والتوزيع والتوافر.') :
        t('Try fewer filters or send your preferences so we can check other options.',
          'جرّب خيارات أقل أو أرسل تفضيلاتك لنبحث عن خيارات أخرى.');
      const lines = [rent?t('Hello LANA, I’m looking to rent.','مرحباً لانا، أرغب في الاستئجار.'):t('Hello LANA, I’m looking to buy.','مرحباً لانا، أرغب في الشراء.')];
      for (const el of form.querySelectorAll('select')) {
        if (el.value) lines.push(el.previousElementSibling.textContent+': '+el.selectedOptions[0].textContent);
      }
      if (fields.budget.value) lines.push(budgetTitle+': '+fields.budget.value);
      if (fields.place.value.trim()) lines.push(t('Location','الموقع')+': '+fields.place.value.trim());
      if (n) lines.push(t('Interested in','أهتم بمشاريع')+': '+matches.map(p=>p.name).join(', '));
      lines.push(t('Could you confirm suitable options and prices?','ما الخيارات المتاحة والأسعار؟'));
      message = lines.join('\n');
      whatsapp.href = 'https://wa.me/+96103515225?text='+encodeURIComponent(message);
    }
    form.oninput = e => {
      if (e.target.name === 'intent') fields.budget.value = budgets[fields.intent.value];
      budgets[fields.intent.value] = fields.budget.value;
      update();
    };
    form.onreset = () => { budgets.buy = budgets.rent = ''; queueMicrotask(update); };
    whatsapp.onclick = () => form.reportValidity();
    form.onsubmit = e => { e.preventDefault(); whatsapp.click(); };
    root.querySelector('.finder-actions button').onclick = () => {
      if (!form.reportValidity()) return;
      const contact = document.querySelector('#contactForm');
      const box = contact.elements.message;
      const note = lastMessage ? box.value.replace(lastMessage,'').trim() : box.value.trim();
      box.value = message + (note ? '\n\n'+note : '');
      lastMessage = message;
      contact.elements.name.focus({preventScroll:true});
      document.querySelector('#contact').scrollIntoView();
    };
    update();
  }
  document.addEventListener('lana-language',render);
  render();
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('using-finder',entry.isIntersecting);
  },{rootMargin:'-15% 0px -8%'}).observe(root);
})();
