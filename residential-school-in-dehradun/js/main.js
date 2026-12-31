/* ===== Slider ===== */
const slider = document.querySelector('.slider');
const slides = [...slider.querySelectorAll('.slide')];
const dotsWrap = document.querySelector('.dots');
const topEl = document.querySelector('.word-top');
const bottomEl = document.querySelector('.word-bottom');
const DELAY = 4000, SPEED = 1000;
let current = 0, busy = false, timer;

const dots = slides.map((_, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
  dot.classList.toggle('active', i === 0);
  dot.onclick = () => go(i);
  dotsWrap.appendChild(dot);
  return dot;
});

function changeText(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  el.animate(
    [{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 600, delay: 200, easing: 'ease-out', fill: 'backwards' }
  );
}

function go(index, dir = 1) {
  const next = (index + slides.length) % slides.length;
  if (busy || next === current) return;
  busy = true;
  clearTimeout(timer);

  const oldSlide = slides[current], newSlide = slides[next];
  newSlide.classList.add('entering');
  changeText(topEl, newSlide.dataset.top);
  changeText(bottomEl, newSlide.dataset.bottom);
  dots.forEach((d, i) => d.classList.toggle('active', i === next));

  // puri nayi image purani ke upar slide hoke aati hai
  newSlide.animate(
    [{ transform: `translateX(${dir * 100}%)` }, { transform: 'translateX(0)' }],
    { duration: SPEED, easing: 'cubic-bezier(.7,0,.2,1)' }
  ).onfinish = () => {
    oldSlide.classList.remove('active');
    newSlide.classList.replace('entering', 'active');
    current = next;
    busy = false;
    autoPlay();
  };
}

function autoPlay() {
  clearTimeout(timer);
  timer = setTimeout(() => go(current + 1), DELAY);
}

/* Swipe */
let startX = null;
slider.addEventListener('pointerdown', e => startX = e.clientX);
slider.addEventListener('pointerup', e => {
  if (startX === null) return;
  const diff = e.clientX - startX;
  if (Math.abs(diff) > 40) go(current - Math.sign(diff), -Math.sign(diff));
  startX = null;
});
slider.addEventListener('dragstart', e => e.preventDefault());
autoPlay();

/* ===== Enquiry drawer / mobile form ===== */
const enquiry = document.getElementById('enquiry');
const panel = enquiry.querySelector('.panel');
const mobile = window.matchMedia('(max-width: 767.98px)');
const setOpen = open => enquiry.classList.toggle('open', open);

document.querySelectorAll('[data-enquire]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (mobile.matches) panel.scrollIntoView({ behavior: 'smooth' });
    else if (btn.closest('.side-tabs')) setOpen(!enquiry.classList.contains('open'));
    else setOpen(true);
  });
});

enquiry.querySelector('.close-form').onclick = () => setOpen(false);
document.addEventListener('keydown', e => e.key === 'Escape' && setOpen(false));
document.addEventListener('click', e => {
  if (!enquiry.contains(e.target) && !e.target.closest('[data-enquire]')) setOpen(false);
});

/* ===== Marquee ===== */
document.querySelectorAll('.marquee').forEach(box => {
  const track = box.querySelector('.track');
  const originals = [...track.children];
  const dir = Number(box.dataset.dir);      // 1 = left, -1 = right
  const SPEED = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 50; // px per second
  let pos = 0, loop = 0, hover = false, dragX = null, last = performance.now();

  function build() {
    track.replaceChildren(...originals);
    const copy = () => originals.forEach(el => {
      const c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
    copy();
    loop = track.children[originals.length].offsetLeft - track.children[0].offsetLeft;
    for (let i = Math.ceil(box.offsetWidth / loop); i > 0; i--) copy();
  }

  function draw() {
    pos = ((pos % loop) + loop) % loop;
    track.style.transform = `translate3d(${-pos}px,0,0)`;
  }

  function tick(now) {
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    if (!hover && dragX === null) pos += dir * SPEED * dt;
    draw();
    requestAnimationFrame(tick);
  }

  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  box.addEventListener('pointerleave', () => hover = false);

  box.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragX = e.clientX;
    box.setPointerCapture(e.pointerId);
    box.classList.add('dragging');
  });
  box.addEventListener('pointermove', e => {
    if (dragX === null) return;
    pos -= e.clientX - dragX;
    dragX = e.clientX;
  });
  const end = () => { dragX = null; box.classList.remove('dragging'); };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);

  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== width) { width = innerWidth; build(); }
  });

  build();
  requestAnimationFrame(tick);
});

/* ===== Video Cards ===== */
const vcards = [...document.querySelectorAll('.vcard')];

vcards.forEach(card => {
  const video = card.querySelector('video');
  const sync = () => card.classList.toggle('playing', !video.paused && !video.ended);

  card.addEventListener('click', () => video.paused ? video.play().catch(() => { }) : video.pause());

  // ek video chalte hi baaki sab pause
  video.addEventListener('play', () => {
    vcards.forEach(other => {
      const v = other.querySelector('video');
      if (v !== video && !v.paused) v.pause();
    });
    sync();
  });

  ['pause', 'ended'].forEach(ev => video.addEventListener(ev, sync));
});

// card screen se bahar jaye to video pause
vcards.forEach(card => {
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) card.querySelector('video').pause();
  }, { threshold: 0.2 }).observe(card);
});

/* ===== FAQ Accordion ===== */
const items = [...document.querySelectorAll('.faq-item')];

items.forEach(item => {
  const btn = item.querySelector('button');

  btn.addEventListener('click', () => {
    const open = !item.classList.contains('open');

    // ek time par ek hi open
    items.forEach(i => {
      i.classList.remove('open');
      i.querySelector('button').setAttribute('aria-expanded', 'false');
    });

    if (open) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ===== Form ===== */
const CRM = {
  url: 'https://crm.mediagarh.com/CRM/api/leads/create',
  apiKey: 'b62d20f5cd5e82d3ee1cfe7fc85cccbbe43db37e36830923557c912602afe023',
  formId: 124,
  thankYouUrl: '../thank-you.html',
  phone: '+91 8439311942'
};

const form = document.getElementById('enquiryForm');
const msg = form.querySelector('.form-msg');
const submitBtn = form.querySelector('.submit-btn');
const defaultBtnText = submitBtn.textContent;
const urlParams = new URLSearchParams(window.location.search);
const phoneInput = form.elements.phone;

// mobile field me sirf 10 digits (+91 / 0 paste ho to hata dein)
phoneInput.addEventListener('input', () => {
  let digits = phoneInput.value.replace(/\D/g, '');
  if (digits.length > 10) digits = digits.replace(/^(91|0)/, '');
  phoneInput.value = digits.slice(0, 10);
});

form.addEventListener('submit', async e => {
  e.preventDefault();

  form.classList.add('was-validated');
  if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
    msg.textContent = 'Please fill all required fields with valid details.';
    const firstInvalid = form.querySelector(':invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const phone = form.elements.phone.value.trim();
  const grade = form.elements.grade.value.trim();
  const state = form.elements.state.value.trim();
  const city = form.elements.city.value.trim();

  const payload = {
    form_id: CRM.formId,
    first_name: name,
    last_name: '',
    email: email,
    phone: phone,
    utm_source: urlParams.get('utm_source') || '',
    utm_medium: urlParams.get('utm_medium') || '',
    utm_campaign: urlParams.get('utm_campaign') || '',
    landing_url: window.location.href,
    referrer_url: document.referrer || '',
    custom_fields: {
      field_field_1796453189879_6ndha: {
        label: 'Name',
        type: 'text',
        value: name,
        map_to: 'first_name'
      },
      field_field_1796453190479_7uq6w: {
        label: 'Phone Number',
        type: 'phone',
        value: phone,
        map_to: 'phone_number'
      },
      field_field_1796453190896_e1qmw: {
        label: 'Email Address',
        type: 'email',
        value: email,
        map_to: 'email'
      },
      field_field_1796453195212_x3847: {
        label: 'Class',
        type: 'select',
        value: grade,
        map_to: 'class'
      },
      field_field_1796453199530_qdvd8: {
        label: 'State',
        type: 'text',
        value: state,
        map_to: 'state'
      },
      field_field_1796453200031_b5tjs: {
        label: 'City',
        type: 'text',
        value: city,
        map_to: 'city'
      },
      field_field_1798701582965_c95cx: {
        label: 'Residential Boarding',
        type: 'text',
        value: 'Residential Boarding',
        map_to: 'schooling_option'
      }
    }
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';
  msg.textContent = 'Sending...';

  try {
    const res = await fetch(CRM.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-API-KEY': CRM.apiKey
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Server responded with status ' + res.status);

    try {
      sessionStorage.setItem(
        'leadFormData',
        JSON.stringify({ name, email, phone, grade, state, city })
      );
    } catch (err) { }

    const thankYouParams = new URLSearchParams({ name, email, phone, grade, state, city });
    form.reset();
    form.classList.remove('was-validated');
    window.location.href = CRM.thankYouUrl + '?' + thankYouParams.toString();
  } catch (err) {
    console.error('CRM Submission Error:', err);
    msg.textContent = 'Could not send. Please try again or call ' + CRM.phone + '.';
    submitBtn.disabled = false;
    submitBtn.textContent = defaultBtnText;
  }
});
