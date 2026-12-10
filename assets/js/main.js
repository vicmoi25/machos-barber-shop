/* =========================================================
   Macho's Barber Shop — interacción
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     CONFIGURACIÓN (editar aquí)
     --------------------------------------------------------- */
  const CONFIG = {
    whatsapp: '51978292148',            // Número de WhatsApp en formato internacional, sin "+"
    heroVideo: '',                       // Ej.: 'assets/video/hero.mp4' (sin audio, en bucle). Vacío = foto con movimiento.
    barbers: ['Mufasa', 'Jefferson', 'George'], // Barberos que se muestran en la reserva (+ "Sin preferencia" y "Otro").
    open: { days: [1, 2, 3, 4, 5, 6], from: 10 * 60, to: 20 * 60 + 30 }, // Lun–Sáb 10:00–20:30 (hora de Lima)
    slotStep: 30,                        // minutos entre horarios disponibles
    bookingDays: 14,                     // días que se muestran para reservar
    googlePlaces: { apiKey: '', placeId: '' } // Opcional: reseñas en vivo (Places API New). Restringir la key por dominio.
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const TZ = 'America/Lima';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     TEXTOS (ES está en el HTML; aquí EN y los textos dinámicos)
     --------------------------------------------------------- */
  const EN = {
    'skip': 'Skip to content',
    'nav.services': 'Services', 'nav.about': 'About', 'nav.gallery': 'Lookbook', 'nav.reviews': 'Reviews', 'nav.location': 'Location', 'nav.open': 'Open menu',
    'cta.book': 'Book now', 'cta.bookNow': 'Book now', 'cta.whatsapp': 'Message us on WhatsApp',
    'hero.alt': "Barber doing a fade with clippers at Macho's Barber Shop",
    'hero.eyebrow': 'Barber shop in Miraflores · Calle Berlín 413',
    'hero.title': 'Your style in the heart of <em>Miraflores</em>',
    'hero.lead': 'Haircuts, fades and hot-towel beard rituals, just a short walk from Kennedy Park. Every service includes a complimentary drink.',
    'hero.rating': '· 43 Google reviews', 'hero.hours': 'Mon–Sat · 10:00 am – 8:30 pm', 'hero.scroll': 'See services',
    'services.eyebrow': 'Our menu', 'services.title': 'Services & prices',
    'services.sub': 'Prices in Peruvian soles (S/). Every service includes a complimentary drink.', 'services.cats': 'Service categories',
    'cat.cuts': 'Haircuts', 'cat.beard': 'Beard', 'cat.combos': 'Combos', 'cat.extras': 'Extras',
    'svc.corte': 'Haircut', 'svc.corte.d': 'Classic, fade or scissor cut, finished and styled. Includes a complimentary drink.',
    'svc.infantil': "Kids' cut", 'svc.infantil.d': 'For the little ones, with designs and lines on request.',
    'svc.ritual': 'Premium Beard Ritual', 'svc.ritual.d': 'Hot towels, facial massage and a Black Mask treatment.',
    'svc.barba': 'Beard trim', 'svc.barba.d': 'Shaping and line-up for a clean, defined beard.',
    'svc.combo': 'Cut + Beard + Face mask', 'svc.combo.d': 'The house package: haircut of your choice, beard trim and a face mask. Includes a complimentary drink.',
    'svc.facial': 'Facial cleansing', 'svc.facial.d': "Cleansing and a mask for men's skin.",
    'svc.tinte': 'Hair or beard color', 'svc.tinte.d': 'Color or grey coverage. Quoted by length.',
    'svc.diseno': 'Design / lines', 'svc.diseno.d': 'Freehand lines and designs to complete your cut.',
    'price.ask': 'Ask us', 'combos.badge': 'Special offer',
    'perk': '<strong>Complimentary drink</strong> included with every service.',
    'services.note': "Services marked “Ask us” are quoted on WhatsApp based on your hair and beard. Tap any service to book it.",
    'img.tools': 'Combs, clippers and razor on the workstation',
    'img.scissors': 'Barber scissors and clips on a towel',
    'img.team': "The Macho's Barber Shop team at the Miraflores shop",
    'about.badge': 'on Google Maps', 'about.eyebrow': "The Macho's experience", 'about.title': 'Classic barbering, modern technique',
    'about.p1': "At Macho's Barber Shop a team of professional barbers is ready to give you a great cut or shave right in Miraflores. The straight razor, hot towel and scissors of the traditional barber shop, with the fades and finishes people want today.",
    'about.team': '<strong>The team:</strong> 4 expert barbers plus the founder of the house, including <em>Mufasa</em>, <em>Jefferson</em> and <em>George</em>.',
    'about.p2': "Classic barber chairs, good music and a complimentary drink with every service. We're on Calle Berlín, a few blocks from Kennedy Park — perfect if you live, work or are staying in Miraflores.",
    'feat.1.t': 'Professional barbers', 'feat.1.d': 'Precision fades, scissor work and line-ups.',
    'feat.2.t': 'Premium beard ritual', 'feat.2.d': 'Hot towels, facial massage and a Black Mask.',
    'feat.3.t': 'Great vibe & music', 'feat.3.d': 'One of the things our clients mention most.',
    'feat.4.t': 'Complimentary drink', 'feat.4.d': 'Included with every service.',
    'look.eyebrow': 'Lookbook', 'look.title': 'Pick your style before you sit down',
    'look.sub': 'Real cuts done at our shop. Save the one you like and show it to your barber.',
    'look.prev': 'Previous', 'look.next': 'Next', 'look.aria': 'Haircut gallery',
    'look.1': 'Textured mid fade', 'look.1.alt': 'Side view of a mid fade with a textured top',
    'look.2': 'Pompadour + skin fade + beard', 'look.2.alt': 'Pompadour with a skin fade and a shaped beard',
    'look.3': 'High fade · slick back', 'look.3.alt': 'High fade with the hair slicked back',
    'look.4': "Kids' cut with design", 'look.4.alt': 'Boy with a fade and a design line next to his barber',
    'look.5': 'Our shop', 'look.5.alt': 'Classic chrome barber chairs at the shop',
    'look.6': 'Your chair is waiting', 'look.6.alt': "Barber chairs with the Macho's cape in front of the mirrors",
    'look.want': 'I want this', 'look.visit': 'Visit us', 'look.more': 'See more cuts on Instagram', 'look.follow': 'Follow',
    'band.title': 'Book in 3 clicks', 'band.s1': 'Choose your service', 'band.s2': 'Barber, day & time', 'band.s3': 'Confirm on WhatsApp',
    'reviews.eyebrow': 'Google reviews', 'reviews.title': 'What our clients say', 'reviews.aria': '4.6 out of 5 stars',
    'reviews.count': '43 reviews on Google Maps', 'reviews.read': 'Read reviews on Google', 'reviews.write': 'Leave a review',
    'reviews.themes': 'Most mentioned in reviews',
    'theme.1.t': 'Friendly, professional service', 'theme.1.d': "Clients highlight the warm attention and the barbers' professionalism on every cut.",
    'theme.2.t': 'Great atmosphere & music', 'theme.2.d': "The shop's vibe is one of the most talked-about things: a visit you enjoy, not just an errand.",
    'theme.3.t': 'Top-notch facilities', 'theme.3.d': 'Classic barber chairs and a comfortable, well-equipped space right on Calle Berlín.',
    'theme.4.t': 'The complimentary drink', 'theme.4.d': "Drinks during the service are one of our visitors' favorite touches.",
    'loc.eyebrow': 'Visit us', 'loc.title': 'Location & hours',
    'loc.sub': 'On Calle Berlín, a short walk from Kennedy Park and steps from Av. José Pardo.',
    'loc.address': 'Address', 'loc.lm1': '≈ 7-minute walk from Kennedy Park', 'loc.lm2': 'Steps from Av. José Pardo',
    'loc.directions': 'Get directions', 'loc.hours': 'Opening hours', 'loc.closed': 'Closed',
    'loc.holidays': 'Hours may vary on public holidays.', 'loc.pay': 'Payment methods', 'loc.contact': 'Contact',
    'day.0': 'Sunday', 'day.1': 'Monday', 'day.2': 'Tuesday', 'day.3': 'Wednesday', 'day.4': 'Thursday', 'day.5': 'Friday', 'day.6': 'Saturday',
    'pay.cards': 'Visa / Mastercard', 'pay.nfc': 'Contactless (NFC)', 'pay.cash': 'Cash',
    'footer.tag': 'Barber shop in Miraflores, Lima. Haircuts, fades, beard trims and classic shaves near Kennedy Park.',
    'bk.kicker': 'Book your appointment', 'bk.close': 'Close', 'bk.barber': 'Barber', 'bk.barberName': "Your barber's name",
    'bk.day': 'Day', 'bk.time': 'Time', 'bk.name': 'Your name (optional)',
    'bk.note': 'WhatsApp will open with your message ready. The shop will confirm availability.',
    'bk.back': 'Back', 'bk.next': 'Continue', 'bk.confirm': 'Confirm on WhatsApp'
  };

  // Textos generados por JS en ambos idiomas
  const T = {
    es: {
      metaTitle: "Macho's Barber Shop | Barbería en Miraflores cerca al Parque Kennedy",
      metaDesc: 'Barbería en Miraflores, Lima: cortes de cabello, fades, arreglo de barba y afeitado clásico con toalla caliente en Calle Berlín 413, a pasos del Parque Kennedy. Reserva por WhatsApp. Lun a sáb 10:00–20:30.',
      langLabel: 'Switch to English',
      step1: 'Elige tu servicio', step2: 'Barbero, día y hora', step3: 'Confirma tu cita',
      any: 'Sin preferencia', fav: 'Tengo un favorito', other: 'Otro', ask: 'Consultar',
      today: 'Hoy', tomorrow: 'Mañana', closedDay: 'Cerrado', noSlots: 'No quedan horarios para este día. Elige otro día.',
      sService: 'Servicio', sBarber: 'Barbero', sDate: 'Día', sTime: 'Hora', sPrice: 'Precio', from: 'desde',
      openNow: 'Abierto ahora · cierra 20:30', opensToday: 'Cerrado · abre hoy a las 10:00',
      opensTomorrow: 'Cerrado · abre mañana a las 10:00', opensMonday: 'Cerrado · abre el lunes a las 10:00',
      waGeneric: "Hola Macho's Barber, quiero información para agendar una cita.",
      msg: (s) => `Hola Macho's Barber, quiero agendar ${s.article} ${s.service} para el día ${s.date} a las ${s.time}.` +
        `\nBarbero: ${s.barber}` + (s.name ? `\nNombre: ${s.name}` : '') + '\n(Enviado desde la web)'
    },
    en: {
      metaTitle: "Macho's Barber Shop | Barber in Miraflores near Kennedy Park, Lima",
      metaDesc: "Barber shop in Miraflores, Lima: haircuts, fades, beard trims and classic hot-towel shaves at Calle Berlín 413, steps from Kennedy Park. Book on WhatsApp. Mon–Sat 10 am–8:30 pm.",
      langLabel: 'Cambiar a español',
      step1: 'Choose your service', step2: 'Barber, day & time', step3: 'Confirm your booking',
      any: 'No preference', fav: 'I have a favorite', other: 'Other', ask: 'Ask us',
      today: 'Today', tomorrow: 'Tomorrow', closedDay: 'Closed', noSlots: 'No times left for this day. Please pick another day.',
      sService: 'Service', sBarber: 'Barber', sDate: 'Day', sTime: 'Time', sPrice: 'Price', from: 'from',
      openNow: 'Open now · closes 8:30 pm', opensToday: 'Closed · opens today at 10:00 am',
      opensTomorrow: 'Closed · opens tomorrow at 10:00 am', opensMonday: 'Closed · opens Monday at 10:00 am',
      waGeneric: "Hi Macho's Barber, I'd like some information to book an appointment.",
      msg: (s) => `Hi Macho's Barber, I'd like to book: ${s.service} on ${s.date} at ${s.time}.` +
        `\nBarber: ${s.barber}` + (s.name ? `\nName: ${s.name}` : '') + '\n(Sent from the website)'
    }
  };
  const FEMININE = new Set(['facial']); // "una" en el mensaje en español

  let lang = 'es';
  const t = (k) => T[lang][k];

  /* ---------------------------------------------------------
     IDIOMA
     --------------------------------------------------------- */
  const originals = new WeakMap();
  function keep(el, prop, value) {
    let o = originals.get(el);
    if (!o) { o = {}; originals.set(el, o); }
    if (!(prop in o)) o[prop] = value;
    return o[prop];
  }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    document.documentElement.lang = lang === 'en' ? 'en' : 'es-PE';

    $$('[data-i18n]').forEach((el) => {
      const es = keep(el, 'text', el.textContent);
      el.textContent = lang === 'en' ? (EN[el.dataset.i18n] ?? es) : es;
    });
    $$('[data-i18n-html]').forEach((el) => {
      const es = keep(el, 'html', el.innerHTML);
      el.innerHTML = lang === 'en' ? (EN[el.dataset.i18nHtml] ?? es) : es;
    });
    $$('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        const es = keep(el, 'attr:' + attr, el.getAttribute(attr) || '');
        el.setAttribute(attr, lang === 'en' ? (EN[key] ?? es) : es);
      });
    });

    document.title = t('metaTitle');
    $('meta[name="description"]').setAttribute('content', t('metaDesc'));
    $('#langToggle').setAttribute('aria-label', t('langLabel'));
    try { localStorage.setItem('lang', lang); } catch (e) { /* modo privado */ }

    updateWaLinks();
    updateStatus();
    if (booking.dialog.open) booking.render();
  }

  function initLang() {
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch (e) { /* */ }
    const q = new URLSearchParams(location.search).get('lang');
    const initial = q || saved || 'es';
    if (initial === 'en') applyLang('en'); else { updateWaLinks(); updateStatus(); }
    $('#langToggle').addEventListener('click', () => applyLang(lang === 'es' ? 'en' : 'es'));
  }

  /* ---------------------------------------------------------
     WHATSAPP
     --------------------------------------------------------- */
  const waUrl = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  function updateWaLinks() { $$('[data-wa]').forEach((a) => { a.href = waUrl(t('waGeneric')); }); }

  /* ---------------------------------------------------------
     HORA DE LIMA, ESTADO ABIERTO/CERRADO
     --------------------------------------------------------- */
  function limaNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const date = new Date(Date.UTC(+p.year, +p.month - 1, +p.day)); // fecha "de Lima" en UTC
    return { date, dow: date.getUTCDay(), mins: (+p.hour % 24) * 60 + (+p.minute) };
  }

  function updateStatus() {
    const { dow, mins } = limaNow();
    const isDay = CONFIG.open.days.includes(dow);
    const open = isDay && mins >= CONFIG.open.from && mins < CONFIG.open.to;
    let text;
    if (open) text = t('openNow');
    else if (isDay && mins < CONFIG.open.from) text = t('opensToday');
    else text = (dow === 6 || dow === 0) ? t('opensMonday') : t('opensTomorrow');
    $$('[data-status]').forEach((el) => {
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-closed', !open);
      $('[data-status-text]', el).textContent = text;
    });
    $$('.hours tr').forEach((tr) => tr.classList.toggle('is-today', +tr.dataset.day === dow));
  }

  /* ---------------------------------------------------------
     HEADER, MENÚ MÓVIL
     --------------------------------------------------------- */
  function initHeader() {
    const header = $('.header'); const nav = $('#nav'); const burger = $('#burger');
    const onScroll = () => header.classList.toggle('is-solid', scrollY > 24 || nav.classList.contains('is-open'));
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const setNav = (open) => {
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      onScroll();
    };
    burger.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
    $$('a', nav).forEach((a) => a.addEventListener('click', () => setNav(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  }

  /* ---------------------------------------------------------
     VIDEO DEL HERO (opcional)
     --------------------------------------------------------- */
  function initHeroVideo() {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!CONFIG.heroVideo || reduceMotion || saveData) return;
    const media = $('#heroMedia'); const img = $('img', media);
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto', poster: img.currentSrc || img.src });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.src = CONFIG.heroVideo;
    v.addEventListener('canplay', () => { img.style.display = 'none'; v.play().catch(() => {}); }, { once: true });
    v.addEventListener('error', () => v.remove(), { once: true });
    media.appendChild(v);
  }

  /* ---------------------------------------------------------
     PESTAÑAS DE CATEGORÍAS
     --------------------------------------------------------- */
  function initCatTabs() {
    const links = $$('.cat-tabs a'); const cats = $$('.menu__cat');
    const section = $('#servicios'); let ticking = false;
    const update = () => {
      ticking = false;
      const r = section.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const line = innerHeight * 0.4;
      // En escritorio las categorías van en 2 columnas: se toma la más baja que ya cruzó la línea
      let current = null;
      cats.forEach((c) => { if (c.getBoundingClientRect().top <= line) current = c; });
      links.forEach((a) => a.classList.toggle('is-active', !!current && a.getAttribute('href') === '#' + current.id));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------------------------------------------------------
     CARRUSEL + LIGHTBOX
     --------------------------------------------------------- */
  function initCarousel() {
    const track = $('[data-carousel]'); if (!track) return;
    const step = () => { const card = $('.post', track); return card ? card.getBoundingClientRect().width + 16 : 320; };
    $('[data-carousel-prev]').addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('[data-carousel-next]').addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') track.scrollBy({ left: step(), behavior: 'smooth' });
      if (e.key === 'ArrowLeft') track.scrollBy({ left: -step(), behavior: 'smooth' });
    });

    const lb = $('#lightbox'); const lbImg = $('#lightboxImg');
    $$('[data-lightbox]').forEach((btn) => btn.addEventListener('click', () => {
      lbImg.src = btn.dataset.lightbox;
      lbImg.alt = $('img', btn).alt;
      lb.showModal();
    }));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });
  }

  /* ---------------------------------------------------------
     RESERVA EN 3 PASOS → WHATSAPP
     --------------------------------------------------------- */
  const booking = {
    dialog: $('#booking'),
    step: 1,
    state: { service: null, barber: 'any', barberName: '', day: null, time: null },

    services() {
      return $$('.menu__cat').map((cat) => ({
        title: $('h3', cat).textContent.trim(),
        items: $$('.menu__item', cat).map((li) => ({
          id: li.dataset.service,
          name: $('.menu__name', li).textContent.trim(),
          price: li.dataset.price ? +li.dataset.price : null,
          from: li.hasAttribute('data-from'),
          mins: +li.dataset.mins
        }))
      }));
    },
    find(id) { for (const g of this.services()) for (const s of g.items) if (s.id === id) return s; return null; },
    priceLabel(s) { return s.price == null ? t('ask') : (s.from ? t('from') + ' ' : '') + 'S/ ' + s.price; },

    days() {
      const { date, mins } = limaNow();
      const out = [];
      for (let i = 0; i < CONFIG.bookingDays; i++) {
        const d = new Date(date.getTime() + i * 864e5);
        const iso = d.toISOString().slice(0, 10);
        const open = CONFIG.open.days.includes(d.getUTCDay());
        out.push({ d, iso, i, open, slots: open ? this.slots(i === 0 ? mins : -1) : [] });
      }
      return out;
    },
    slots(nowMins) {
      const svc = this.find(this.state.service);
      const dur = svc ? svc.mins : 30;
      const last = Math.min(CONFIG.open.to - dur, CONFIG.open.to - CONFIG.slotStep);
      const res = [];
      for (let m = CONFIG.open.from; m <= last; m += CONFIG.slotStep) {
        if (nowMins >= 0 && m < nowMins + 30) continue; // hoy: al menos 30 min de anticipación
        res.push(m);
      }
      return res;
    },
    fmtTime: (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'),
    fmtDate(iso, long = true) {
      const d = new Date(iso + 'T00:00:00Z');
      return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-PE', long
        ? { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }
        : { timeZone: 'UTC', weekday: 'short' }).format(d);
    },

    open(serviceId) {
      this.state = { service: null, barber: 'any', barberName: '', day: null, time: null };
      $('#bkName').value = ''; $('#bkBarberName').value = '';
      if (serviceId && this.find(serviceId)) { this.state.service = serviceId; this.step = 2; } else this.step = 1;
      this.render();
      this.dialog.showModal();
      document.body.classList.add('modal-open');
    },
    go(n) { this.step = n; this.render(); $('.bk-step:not([hidden])', this.dialog)?.scrollTo(0, 0); },

    render() {
      const s = this.state;
      $('[data-bk-title]').textContent = t('step' + this.step);
      $$('.booking__progress li').forEach((li, i) => li.classList.toggle('is-on', i < this.step));
      $$('.bk-step', this.dialog).forEach((sec) => { sec.hidden = +sec.dataset.step !== this.step; });

      // Paso 1: servicios
      if (this.step === 1) {
        const box = $('#bkServices'); box.innerHTML = '';
        this.services().forEach((g) => {
          const wrap = document.createElement('div'); wrap.className = 'bk-group';
          const h = document.createElement('h3'); h.textContent = g.title; wrap.appendChild(h);
          g.items.forEach((it) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'bk-svc';
            b.setAttribute('aria-pressed', String(s.service === it.id));
            b.innerHTML = '<span><strong></strong></span><b></b>';
            $('strong', b).textContent = it.name;
                        $('b', b).textContent = this.priceLabel(it);
            b.addEventListener('click', () => {
              s.service = it.id; s.time = null;
              $$('.bk-svc', box).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
              setTimeout(() => this.go(2), reduceMotion ? 0 : 160);
            });
            wrap.appendChild(b);
          });
          box.appendChild(wrap);
        });
      }

      // Paso 2: barbero, día y hora
      if (this.step === 2) {
        const bb = $('#bkBarbers'); bb.innerHTML = '';
        const opts = [{ v: 'any', l: t('any') }, ...CONFIG.barbers.map((n) => ({ v: 'b:' + n, l: n }))];
        opts.push({ v: 'custom', l: t(CONFIG.barbers.length ? 'other' : 'fav') });
        opts.forEach((o) => bb.appendChild(this.pill(o.l, s.barber === o.v, () => {
          s.barber = o.v; this.render();
          if (o.v === 'custom') $('#bkBarberName').focus();
        })));
        const nameInput = $('#bkBarberName');
        nameInput.hidden = s.barber !== 'custom';
        nameInput.oninput = () => { s.barberName = nameInput.value.trim(); };

        const days = this.days();
        if (!s.day || !days.find((d) => d.iso === s.day && d.slots.length)) {
          const first = days.find((d) => d.slots.length); s.day = first ? first.iso : null;
        }
        const dBox = $('#bkDays'); dBox.innerHTML = '';
        days.forEach((d) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'pill pill--day';
          const top = d.i === 0 ? t('today') : d.i === 1 ? t('tomorrow') : this.fmtDate(d.iso, false).replace('.', '');
          b.innerHTML = '<small></small><strong></strong>';
          $('small', b).textContent = d.open ? top : t('closedDay');
          $('strong', b).textContent = d.d.getUTCDate();
          b.setAttribute('aria-label', this.fmtDate(d.iso));
          b.setAttribute('aria-pressed', String(s.day === d.iso));
          b.disabled = !d.slots.length;
          b.addEventListener('click', () => { s.day = d.iso; s.time = null; this.render(); });
          dBox.appendChild(b);
        });
        requestAnimationFrame(() => { const sel = $('[aria-pressed="true"]', dBox); sel && sel.scrollIntoView({ block: 'nearest', inline: 'center' }); });

        const tBox = $('#bkTimes'); tBox.innerHTML = '';
        const day = days.find((d) => d.iso === s.day);
        if (!day || !day.slots.length) {
          const p = document.createElement('p'); p.className = 'no-slots'; p.textContent = t('noSlots'); tBox.appendChild(p);
        } else {
          day.slots.forEach((m) => tBox.appendChild(this.pill(this.fmtTime(m), s.time === m, () => { s.time = m; this.render(); })));
        }
      }

      // Paso 3: resumen
      if (this.step === 3) {
        const svc = this.find(s.service);
        const rows = [
          [t('sService'), svc.name], [t('sBarber'), this.barberLabel()],
          [t('sDate'), this.fmtDate(s.day)], [t('sTime'), this.fmtTime(s.time)], [t('sPrice'), this.priceLabel(svc)]
        ];
        const dl = $('#bkSummary'); dl.innerHTML = '';
        rows.forEach(([k, v]) => {
          const div = document.createElement('div');
          const dt = document.createElement('dt'); dt.textContent = k;
          const dd = document.createElement('dd'); dd.textContent = v;
          div.append(dt, dd); dl.appendChild(div);
        });
      }

      // Pie
      $('.booking__foot', this.dialog).hidden = this.step === 1;
      $('[data-back]', this.dialog).hidden = this.step === 1;
      $('[data-next]', this.dialog).hidden = this.step !== 2;
      $('[data-next]', this.dialog).disabled = !(s.service && s.day && s.time != null);
      $('[data-confirm]', this.dialog).hidden = this.step !== 3;
    },

    pill(label, pressed, onClick) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pill'; b.textContent = label;
      b.setAttribute('aria-pressed', String(pressed));
      b.addEventListener('click', onClick);
      return b;
    },
    barberLabel() {
      const s = this.state;
      if (s.barber.startsWith('b:')) return s.barber.slice(2);
      if (s.barber === 'custom' && s.barberName) return s.barberName;
      return t('any');
    },
    confirm() {
      const s = this.state; const svc = this.find(s.service);
      const text = T[lang].msg({
        article: FEMININE.has(svc.id) ? 'una' : 'un',
        service: svc.name, date: this.fmtDate(s.day), time: this.fmtTime(s.time),
        barber: this.barberLabel(), name: $('#bkName').value.trim()
      });
      window.open(waUrl(text), '_blank', 'noopener');
      this.dialog.close();
    },

    init() {
      document.addEventListener('click', (e) => {
        const svcBtn = e.target.closest('[data-book-service]');
        const bookBtn = e.target.closest('[data-book]');
        if (svcBtn) { e.preventDefault(); this.open(svcBtn.dataset.bookService); }
        else if (bookBtn) { e.preventDefault(); this.open(); }
      });
      $('[data-next]', this.dialog).addEventListener('click', () => this.go(3));
      $('[data-back]', this.dialog).addEventListener('click', () => this.go(this.step - 1));
      $('[data-confirm]', this.dialog).addEventListener('click', () => this.confirm());
      $('[data-close]', this.dialog).addEventListener('click', () => this.dialog.close());
      this.dialog.addEventListener('click', (e) => { if (e.target === this.dialog) this.dialog.close(); });
      this.dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
      $('#bookingForm').addEventListener('submit', (e) => e.preventDefault());
    }
  };

  /* ---------------------------------------------------------
     RESEÑAS EN VIVO DE GOOGLE (opcional)
     --------------------------------------------------------- */
  async function initLiveReviews() {
    const { apiKey, placeId } = CONFIG.googlePlaces;
    if (!apiKey || !placeId) return;
    try {
      const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=${lang}`, {
        headers: { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews' }
      });
      if (!res.ok) return;
      const data = await res.json();
      const box = $('#liveReviews');
      (data.reviews || []).slice(0, 4).forEach((r) => {
        const art = document.createElement('article'); art.className = 'review';
        art.innerHTML = '<div class="review__head"><img alt="" width="38" height="38" loading="lazy" referrerpolicy="no-referrer"><div><strong></strong><small></small></div></div><div class="review__stars"></div><p></p><a class="review__attr" target="_blank" rel="noopener">Google</a>';
        const a = r.authorAttribution || {};
        $('img', art).src = a.photoUri || 'assets/img/favicon-48.png';
        $('strong', art).textContent = a.displayName || 'Google';
        $('small', art).textContent = r.relativePublishTimeDescription || '';
        $('.review__stars', art).textContent = '★'.repeat(Math.round(r.rating || 0));
        $('p', art).textContent = (r.text && r.text.text) || '';
        const link = $('a', art); if (a.uri) link.href = a.uri; else link.remove();
        box.appendChild(art);
      });
      if (box.children.length) box.hidden = false;
      if (data.rating) $$('.score__num').forEach((el) => { el.textContent = data.rating.toFixed(1); });
    } catch (e) { /* sin conexión o key inválida: se mantiene el resumen estático */ }
  }

  /* ---------------------------------------------------------
     ANIMACIÓN AL HACER SCROLL
     --------------------------------------------------------- */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const els = $$('.section__head, .menu__cat, .about__photo, .about__text, .score, .theme, .map, .info__block, .band__inner');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------------------------------------------------------
     INICIO
     --------------------------------------------------------- */
  booking.init();
  initHeader();
  initLang();
  initHeroVideo();
  initCatTabs();
  initCarousel();
  initReveal();
  initLiveReviews();
  setInterval(updateStatus, 60 * 1000);
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
