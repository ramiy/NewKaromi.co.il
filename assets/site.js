'use strict'

const menu = document.querySelector('.menu')
const nav = document.querySelector('#primary')
const header = document.querySelector('.masthead')
const mobile = matchMedia('(width < 950px)')

nav.addEventListener('click', () => { menu.open = false })
mobile.addEventListener('change', () => { menu.open = false })
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, ({target}) => {
    if (!nav.contains(target) && !menu.contains(target)) menu.open = false
  })
}

function trackSection() {
  const links = [...nav.querySelectorAll('a')]
  const sections = links.map(link => document.querySelector(link.hash))
  function update() {
    const threshold = header.offsetHeight + window.innerHeight * .24
    const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold)
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', current === 0 ? 'page' : 'location')
      else link.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll', update, {passive: true})
  window.addEventListener('resize', update)
  update()
}

function controls(selector, move) {
  const group = document.querySelector(selector)
  group.hidden = false
  group.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => move(Number(button.dataset.step)))
  })
}

function swipe(element, move) {
  let start
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null
  }, {passive: true})
  element.addEventListener('touchend', event => {
    if (!start) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(end.clientY - start.clientY)) {
      move(Math.sign(dx))
    }
    start = null
  })
}

function showcase() {
  const stage = document.querySelector('.stage')
  const slides = stage.querySelectorAll('img')
  const pager = document.querySelector('.pager')
  pager.querySelector('.total').textContent = String(slides.length).padStart(2, '0')
  pager.style.setProperty('--slide-count', slides.length)
  let index = 0
  function move(step) {
    slides[index].hidden = true
    index = (index + slides.length + step) % slides.length
    stage.dataset.changed = ''
    slides[index].hidden = false
    pager.querySelector('b').textContent = String(index + 1).padStart(2, '0')
    pager.style.setProperty('--progress', index * 100 + '%')
    pager.querySelector('[role=status]').textContent = slides[index].alt
  }
  controls('.slide-buttons', move)
  pager.hidden = false
  swipe(stage, move)
}

function gallery() {
  const strip = document.querySelector('.samples')
  const photos = [...strip.querySelectorAll('a')]
  const dialog = document.querySelector('dialog')
  const image = dialog.querySelector('img')
  let index = 0

  controls('.gallery-buttons', step => {
    const count = Number(getComputedStyle(strip).getPropertyValue('--count'))
    const stride = photos[0].offsetLeft - photos[1].offsetLeft
    const first = Math.round(-strip.scrollLeft / stride)
    const last = photos.length - count
    let target = Math.min(last, Math.max(0, first + step * count))
    if (step < 0 && first <= 0) target = last
    if (step > 0 && first >= last) target = 0
    strip.scrollTo({left: -target * stride})
  })

  if (!dialog.showModal) return
  function show(step) {
    index = (index + step + photos.length) % photos.length
    image.src = photos[index].href
    image.alt = photos[index].querySelector('img').alt
    dialog.querySelector('[role=status]').textContent = image.alt + ' (' + (index + 1) + ' מתוך ' + photos.length + ')'
  }
  photos.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    index = i
    show(0)
    dialog.showModal()
  }))
  controls('.viewer-buttons', show)
  swipe(image, show)
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(1)
    if (event.key === 'ArrowRight') show(-1)
  })
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.close')) dialog.close()
  })
}

function contactForm() {
  const form = document.querySelector('form')
  const status = form.querySelector('.status')
  const submit = form.querySelector('button')
  const production = location.origin === 'https://newkaromi.co.il'
  const key = '6LcGRmopAAAAAMWIJXQZ7xtPNtay0oI8aCyHJxUF'
  let captcha

  // Only load reCAPTCHA for a real submission on the WordPress origin.
  function token() {
    captcha ??= new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://www.google.com/recaptcha/api.js?render=' + key
      script.onload = () => window.grecaptcha.ready(resolve)
      script.onerror = reject
      document.head.append(script)
    })
    return captcha.then(() => window.grecaptcha.execute(key, {action: 'contactform'}))
  }

  async function send(data, signal) {
    data.set('_wpcf7', '46')
    data.set('_wpcf7_version', '5.9.4')
    data.set('_wpcf7_locale', 'en_US')
    data.set('_wpcf7_unit_tag', form.id)
    data.set('_wpcf7_container_post', '341')
    data.set('_wpcf7_posted_data_hash', '')
    data.set('_wpcf7_recaptcha_response', await token())
    const response = await fetch('/wp-json/contact-form-7/v1/contact-forms/46/feedback', {
      method: 'POST', body: data, signal
    })
    if (!response.ok) throw new Error('Form unavailable')
    return response.json()
  }

  if (!production) {
    submit.firstChild.textContent = 'פתיחת טיוטת מייל '
    status.textContent = 'בתצוגה המקדימה הפרטים ייפתחו בטיוטה באפליקציית הדואר שלכם. יש לשלוח את ההודעה משם.'
  }

  form.addEventListener('submit', async event => {
    event.preventDefault()
    const data = new FormData(form)
    if (!production) {
      const body = ['שם', 'טלפון', 'אימייל', 'הודעה'].map((label, i) =>
        label + ': ' + [...data.values()][i]).join('\n')
      location.href = 'mailto:newkaromilab@gmail.com?subject=' + encodeURIComponent('פנייה מהאתר') + '&body=' + encodeURIComponent(body)
      return
    }

    submit.disabled = true
    status.textContent = 'שולחים את הפנייה…'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 25000)
    try {
      const result = await Promise.race([
        send(data, controller.signal),
        new Promise((_, reject) => controller.signal.addEventListener('abort', reject))
      ])
      if (result.status === 'mail_sent') {
        location.assign('/thanks/')
        return
      }
      if (result.status === 'validation_failed') {
        status.textContent = 'בדקו שמילאתם את השם ואת מספר הטלפון ונסו שוב.'
        form.elements.namedItem(result.invalid_fields?.[0]?.field)?.focus()
      } else {
        status.textContent = 'השליחה נכשלה. נסו שוב או פנו אלינו בטלפון או בוואטסאפ.'
      }
    } catch {
      captcha = null
      status.textContent = 'לא התקבל אישור לשליחה. אפשר לפנות אלינו גם בטלפון, במייל או בוואטסאפ.'
    } finally {
      clearTimeout(timeout)
      submit.disabled = false
    }
  })
  form.hidden = false
  // The former desktop and mobile forms now share a single destination.
  if (/^#wpcf7-f(46|173)-p341-o[1-4]$/.test(location.hash)) form.scrollIntoView()
}

if (document.querySelector('.hero')) {
  trackSection()
  showcase()
  gallery()
  contactForm()
}
