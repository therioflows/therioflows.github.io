/**
* Template Name: Mentor
* Template URL: https://bootstrapmade.com/mentor-free-education-bootstrap-theme/
* Updated: Jul 07 2025 with Bootstrap v5.3.7
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader) return;
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    document.querySelector('body').classList.toggle('mobile-nav-active');
    mobileNavToggleBtn.classList.toggle('bi-list');
    mobileNavToggleBtn.classList.toggle('bi-x');
  }
  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
  }

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

})();

/* Keep Mentor's menu state accessible on both pages. */
(() => {
  'use strict';
  const toggle = document.querySelector('.mobile-nav-toggle');
  if (!toggle) return;
  const isOpen = () => document.body.classList.contains('mobile-nav-active');
  function update() {
    toggle.setAttribute('aria-expanded', String(isOpen()));
    toggle.setAttribute('aria-label', isOpen() ? 'Close navigation' : 'Open navigation');
  }
  new MutationObserver(update).observe(document.body, {attributes:true, attributeFilter:['class']});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) { toggle.click(); toggle.focus(); }
  });
  update();
})();

/* GA4: public interface choices only. Do not log form values, search terms or URLs. */
const rioAnalytics = (() => {
  'use strict';
  const page = document.body.dataset.page;
  const source = form => {
    const key = form.dataset.panel;
    if (key === 'founding-list' && form.elements.updates.value === 'Open Flow nights only') return 'open_flow';
    if (key === 'classes-interest') return 'class_alerts';
    if (key === 'founding-list') return 'founding_list';
    return key;
  };
  const track = (event, fields = {}) => {
    if (typeof window.gtag !== 'function') return;
    try { window.gtag('event',event,{rio_page:page,...fields}); } catch {}
  };
  const started = new WeakSet();
  const planned = new WeakSet();
  const venue = item => {
    const parent = item.closest('header,section,aside,footer,.rio-seals');
    return parent?.id || parent?.tagName.toLowerCase() || page;
  };
  document.addEventListener('click',e => {
    const button = e.target.closest('a,button');
    if (!button) return;
    const placement = venue(button);
    if (button.dataset.route) {
      track('rio_form_select',{form_type:button.dataset.route, placement});
    } else if (button.dataset.discipline) {
      track('rio_path_select',{discipline:button.dataset.discipline, placement});
    } else if (button.hasAttribute('data-book-artist')) {
      track('rio_artist_request',{artist_id:button.hash.slice(1), placement});
    } else if (button.dataset.partner) {
      track('rio_partner_click',{partner:button.dataset.partner, placement});
    } else if (button.matches('.rio-socials a, .rio-profile a[href^="https"]')) {
      const network = ['instagram','facebook','tiktok'].find(id => button.hostname.includes(id)) || 'other';
      track('rio_social_click',{network, placement});
    } else if (button.matches('a[href]') && !button.matches('.skip-link') && !button.hostname.startsWith('farodigitalstudio')) {
      const href = button.getAttribute('href');
      const target = button.hash.slice(1) || href.split('.')[0];
      if (/^[a-z0-9-]+$/i.test(target)) track('rio_cta',{cta_target:target, placement});
    } else if (button.matches('.rio-motion-toggle')) {
      track('rio_motion',{motion:button.classList.contains('is-paused') ? 'off' : 'on', placement});
    } else if (button.closest('.rio-roster-tools,.rio-roster-empty')) {
      track('rio_roster_filter',{filter_type:button.hasAttribute('data-clear-search')?'clear':button.closest('.rio-roster-group')?.querySelector('span')?.textContent.toLowerCase() || 'filter'});
    }
  });
  const search = document.querySelector('.rio-roster-search input');
  if (search) search.addEventListener('input', () => track('rio_roster_search'),{once:true});
  document.querySelectorAll('#questions details').forEach((faq,i) => {
    faq.addEventListener('toggle', () => { if (faq.open) track('rio_faq_open',{question_id:'faq_' + (i+1)}); });
  });
  function start(form) {
    if (started.has(form)) return;
    started.add(form);
    track('rio_form_begin',{form_type:source(form)});
  }
  document.addEventListener('input',event => {
    const form = event.target.closest('form.rio-form');
    if (form) start(form);
  });
  document.addEventListener('change',event => {
    const field=event.target, form=field.closest('form.rio-form');
    if (!form) return;
    if (field.closest('.rio-planner') && !planned.has(form)) {
      planned.add(form);
      track('rio_planner_use',{form_type:'booking'});
    }
    if (field.matches('input[name="disciplines"]') && field.checked) track('rio_class_select',{discipline:field.value});
    if (field.matches('select[name="format"]')) track('rio_format_select',{booking_format:field.value});
  });
  function confirmed(form) {
    const type = source(form);
    const fields = {lead_source:type,form_type:type};
    if (type === 'booking') {
      fields.booking_format = form.elements.format.value;
      fields.with_plan = !form.querySelector('.rio-planner').hidden && form.elements.include_plan.checked ? 'yes' : 'no';
    }
    if (type === 'apply') fields.artist_role = form.elements.role.value;
    if (type === 'contact') fields.inquiry_topic = form.elements.topic.value;
    if (type === 'class_alerts') fields.discipline_count = form.querySelectorAll('input[name="disciplines"]:checked').length;
    track('generate_lead',fields);
    started.delete(form);
    planned.delete(form);
  }
  return {track, start, confirmed, error(form) { track('rio_form_error',{form_type:source(form)}); }};
})();

/* A single preference covers the hero, ambient artwork and automatic reel playback. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = document.querySelectorAll('.rio-motion-toggle');
  let stopped = reduced.matches;
  try { stopped = stopped || sessionStorage.getItem('rio-motion') === 'off'; } catch {}
  function sync() {
    document.documentElement.classList.toggle('rio-motion-off', stopped);
    for (const btn of buttons) {
      btn.hidden = false;
      btn.setAttribute('aria-label', stopped ? 'Play background motion' : 'Pause background motion');
      btn.classList.toggle('is-paused', stopped);
    }
    window.dispatchEvent(new Event('rio:motion'));
  }
  for (const btn of buttons) btn.addEventListener('click', () => {
    stopped = !stopped;
    try { sessionStorage.setItem('rio-motion', stopped ? 'off' : 'on'); } catch {}
    sync();
  });
  const change = () => { stopped = reduced.matches; sync(); };
  if (reduced.addEventListener) reduced.addEventListener('change', change);
  else reduced.addListener(change);
  sync();
})();

/* The static profiles are the directory. Search only when there's a choice. */
(() => {
  'use strict';
  const roster = document.querySelector('.rio-roster');
  if (!roster) return;
  const cards = Array.from(roster.querySelectorAll('.rio-profile'));
  if (cards.length < 2) return;

  const tools = roster.querySelector('.rio-roster-tools');
  const search = tools.querySelector('input');
  const clear = tools.querySelector('[data-clear-search]');
  const count = tools.querySelector('[role="status"]');
  const empty = roster.querySelector('.rio-roster-empty');
  const fold = text => text.normalize('NFD').toLowerCase()
    .replace(/[\u0300-\u036f]/g, '').replace(/[-_@.'’]/g, '');
  const split = text => (text || '').split(',').map(value => value.trim()).filter(Boolean);
  const profiles = cards.map(card => ({
    card,
    role: split(card.dataset.role),
    disciplines: split(card.dataset.disciplines),
    text: fold([card.dataset.artist, card.dataset.role, card.dataset.disciplines,
      ...Array.from(card.querySelectorAll('a[href^="https:"]'), a => a.pathname.split('/').filter(Boolean).pop())
    ].join(' '))
  }));

  const selected = {role: new Set(), disciplines: new Set()};
  for (const [key, title] of [['role', 'Role'], ['disciplines', 'Discipline']]) {
    const choices = [...new Set(profiles.flatMap(profile => profile[key]))]
      .filter(value => !profiles.every(profile => profile[key].includes(value)))
      .sort((a, b) => a.localeCompare(b));
    if (!choices.length) continue;
    const group = document.createElement('div');
    group.className = 'rio-roster-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Filter by ' + title.toLowerCase());
    const label = document.createElement('span');
    label.textContent = title;
    group.append(label);
    for (const value of choices) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = value;
      chip.setAttribute('aria-pressed', 'false');
      chip.addEventListener('click', () => {
        const active = selected[key];
        if (active.has(value)) active.delete(value);
        else active.add(value);
        chip.setAttribute('aria-pressed', String(active.has(value)));
        update();
      });
      group.append(chip);
    }
    tools.querySelector('.rio-roster-facets').append(group);
  }

  // Match any selected discipline, plus any selected role, plus every search term.
  function update() {
    const words = fold(search.value).split(/[,\s]+/).filter(Boolean);
    let results = 0;
    for (const profile of profiles) {
      const matches = Object.keys(selected).every(key =>
        !selected[key].size || profile[key].some(value => selected[key].has(value)));
      profile.card.hidden = !matches || !words.every(word => profile.text.includes(word));
      if (!profile.card.hidden) results++;
    }
    count.textContent = results + (results === 1 ? ' profile' : ' profiles');
    empty.hidden = results > 0;
    clear.disabled = !search.value && !selected.role.size && !selected.disciplines.size;
  }

  roster.querySelectorAll('[data-clear-search]').forEach(button => {
    button.addEventListener('click', () => {
      search.value = '';
      Object.values(selected).forEach(values => values.clear());
      tools.querySelectorAll('[aria-pressed]').forEach(chip => chip.setAttribute('aria-pressed', 'false'));
      update();
      search.focus();
    });
  });
  search.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  tools.hidden = false;
  update();
})();

/* A prospective host can sketch a performance schedule without committing to one.
   Only send the draft when they opt in. Artist choices come from the profile cards. */
(() => {
  'use strict';
  const section = document.querySelector('[data-intake]');
  if (!section) return;
  const booking = section.querySelector('[data-panel="booking"]');
  const classes = section.querySelector('[data-panel="classes-interest"]');
  const list = section.querySelector('[data-panel="founding-list"]');
  const shortcuts = new Map([
    ['membership', ['contact', 'topic', 'Gym membership']],
    ['instruction', ['contact', 'topic', 'Classes & instruction']],
    ['space', ['contact', 'topic', 'Offer a space']],
    ['open-flow-updates', ['founding-list', 'updates', 'Open Flow nights only']],
    ['perform', ['apply', 'role', 'Perform']],
    ['teach', ['apply', 'role', 'Teach']]
  ]);

  const profiles = new Map();
  const slug = text => text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  if (booking) {
    document.querySelectorAll('.rio-profile[data-artist]').forEach(card => {
      const name = card.dataset.artist;
      const roles = card.dataset.role.split(',').map(role => role.trim());
      const id = slug(name);
      if (!id || !roles.some(role => ['Performer','Instructor'].includes(role))) return;
      profiles.set(name, roles);
      shortcuts.set(id, ['booking','artist',name]);
      if (!document.getElementById(id)) {
        const marker = document.createElement('span');
        marker.className = 'rio-stop';
        marker.setAttribute('aria-hidden','true');
        marker.id = id;
        section.prepend(marker);
      }
      const button = card.querySelector('[data-book-artist]');
      if (button) button.setAttribute('href', '#' + id);
    });
  }

  function plan() {
    const f = booking.elements;
    const sets = Number(f.sets.value);
    const each = parseInt(f.minutes.value,10);
    const gap = sets > 1 ? parseInt(f.breaks.value,10) : 0;
    const live = sets * each;
    const total = live + (sets - 1) * gap;
    const result = total + ' min total';
    const details = sets + (sets === 1 ? ' set' : ' sets') + ' × ' + each + ' min' +
      (gap ? ' · ' + gap + ' min between sets' : '');
    f.breaks.disabled = sets === 1;
    const timeline = booking.querySelector('.rio-timeline');
    timeline.textContent = '';
    for (let i = 0; i < sets * 2 - 1; i++) {
      const block = document.createElement('span');
      block.style.flexGrow = i % 2 ? gap : each;
      timeline.append(block);
    }
    const run = booking.querySelector('.rio-run');
    const strong = document.createElement('strong');
    strong.textContent = result;
    run.textContent = '';
    run.append(strong,document.createTextNode(live + ' min performing' + (gap ? ' · ' + (total-live) + ' min in breaks' : '')));
    return details + ' | ' + result;
  }

  function matchRoster(preferred) {
    const f = booking.elements;
    const artist = f.artist;
    const selected = preferred || artist.value;
    const format = f.format.value;
    const role = format === 'Live performance' ? 'Performer' : format === 'Group workshop' ? 'Instructor' : '';
    artist.length = 1;
    for (const [name,roles] of profiles) {
      if (!role || roles.includes(role)) artist.add(new Option(name, name));
    }
    artist.value = selected;
    if (artist.selectedIndex < 0) artist.selectedIndex = 0;
    artist.parentElement.hidden = artist.options.length === 1;
    artist.disabled = artist.parentElement.hidden;
    artist.closest('.rio-pair').classList.toggle('rio-single',artist.disabled);
    const planner = booking.querySelector('.rio-planner');
    planner.hidden = planner.disabled = format !== 'Live performance';
    if (!planner.hidden) plan();
    const topic = section.querySelector('.rio-contact-art [data-intro="booking"]');
    topic.querySelector('h2').innerHTML = format === 'Group workshop' ?
      'Host a<br><span>workshop.</span>' : 'Bring flow to<br><span>your event.</span>';
    topic.querySelector('h2 + p').textContent = format === 'Group workshop' ?
      'Tell us what your group wants to learn, where you’ll meet and how many people to expect. We’ll check instructor availability.' :
      'From a single set to a night of live music, tell us what you’re planning. We’ll follow up with availability and a quote.';
  }
  if (booking) {
    booking.elements.format.addEventListener('change', () => matchRoster());
    booking.querySelector('.rio-planner').addEventListener('change',plan);
    matchRoster();
  }
  function classesChanged() {
    const boxes = Array.from(classes.querySelectorAll('[name="disciplines"]'));
    const choice = boxes.some(box => box.checked);
    boxes[0].setCustomValidity(choice ? '' : 'Choose at least one class.');
    const other = classes.querySelector('[data-other]');
    other.hidden = !boxes.find(box => box.value === 'Other').checked;
    classes.elements.other_class.disabled = other.hidden;
    classes.elements.other_class.required = !other.hidden;
  }
  if (classes) {
    classes.querySelector('.rio-interests').addEventListener('change',classesChanged);
    classesChanged();
  }
  function listChanged() {
    const openOnly = list.elements.updates.value === 'Open Flow nights only';
    const frequency = list.elements.frequency;
    frequency.disabled = frequency.parentElement.hidden = openOnly;
    list.elements.zip.closest('.rio-pair').classList.toggle('rio-zip-only',openOnly);
    const intro = section.querySelector('[data-intro="founding-list"]');
    intro.querySelector('h2').innerHTML = openOnly ? 'Open Flow<br><span>nights.</span>' : 'Join the<br><span>Founding List.</span>';
    intro.querySelector('h2 + p').textContent = openOnly ?
      'Get dates, locations and what to bring to our community nights.' : 'Hear when memberships open, get dates for Open Flow nights, or choose both.';
    list.querySelector('[type="submit"]').textContent = openOnly ? 'Get event updates' : 'Join the list';
  }
  if (list) {
    list.elements.updates.addEventListener('change',listChanged);
    listChanged();
  }

  const forms = Array.from(section.querySelectorAll('form[data-panel]'));
  function activate(hash,link) {
    const route = hash.slice(1);
    const preset = shortcuts.get(route);
    const mode = preset ? preset[0] : route;
    const active = forms.find(form => form.dataset.panel === mode);
    if (!active) return;
    for (const form of forms) form.hidden = form !== active;
    section.querySelectorAll('[data-intro]').forEach(el => { el.hidden = el.dataset.intro !== mode; });
    section.querySelectorAll('[data-route]').forEach(a => {
      if (a.dataset.route === mode) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    if (active.hasAttribute('aria-busy')) return;
    const f = active.elements;
    const external = link && !link.hasAttribute('data-route');
    if (preset && mode === 'booking') {
      const name = preset[2];
      f.format.value = profiles.get(name).includes('Performer') ? 'Live performance' : 'Group workshop';
      matchRoster(name);
    } else if (preset) {
      f.namedItem(preset[1]).value = preset[2];
    } else if (external && mode === 'booking') {
      f.artist.selectedIndex = 0;
    } else if (external && mode === 'founding-list' && f.updates.value === 'Open Flow nights only') {
      f.updates.selectedIndex = 0;
    }
    if (link && link.dataset.discipline && active === classes) {
      const field = Array.from(f.disciplines).find(box => box.value === link.dataset.discipline);
      if (field) field.checked = true;
      classesChanged();
    }
    if (mode === 'founding-list') listChanged();
    if (external) active.querySelector('output').textContent = '';
  }
  activate(location.hash);
  window.addEventListener('hashchange', () => activate(location.hash));
  window.addEventListener('pageshow', () => {
    if (booking) matchRoster();
    if (classes) classesChanged();
    if (list) listChanged();
    activate(location.hash);
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    activate(link.hash,link);
  });

  // An inquiry is not permission to send updates. Only the two signups have that field.
  function prepare(form) {
    const fields = new FormData(form);
    const type = form.dataset.panel;
    const data = Object.fromEntries(fields);
    let subject = data.inquiry;
    if (form === booking) {
      for (const key of ['sets','minutes','breaks','include_plan']) delete data[key];
      if (data.format === 'Live performance' && fields.has('include_plan')) data.timing = plan();
      subject += ' | ' + data.format;
      if (profiles.has(data.artist)) subject += ' | ' + data.artist;
    } else if (form === classes) {
      data.disciplines = fields.getAll('disciplines').join(', ');
      data.email_permission = data.also_gym ? 'Selected classes and founding membership' : 'Selected classes only';
      delete data.also_gym;
    } else if (form === list && data.updates === 'Open Flow nights only') {
      data.inquiry = subject = 'Open Flow alerts';
    } else if (type === 'contact') {
      data.inquiry = subject = data.topic;
    } else if (type === 'apply') {
      subject = 'Application | ' + data.role;
    }
    // Filter a Formspark export by interest without treating inquiries as signups.
    if (form === list || form === classes) {
      data.gym_updates = (form === classes ? fields.has('also_gym') : data.updates !== 'Open Flow nights only') ? 'Yes' : 'No';
      data.open_flow_updates = form === list && data.updates !== 'Gym opening & membership' ? 'Yes' : 'No';
      data.class_updates = form === classes ? 'Yes' : 'No';
    }
    delete data['_email.subject'];
    data._email = {subject:'The Rio Flows | ' + subject};
    for (const key of Object.keys(data)) {
      if (typeof data[key] === 'string') data[key] = data[key].trim();
    }
    return data;
  }
  const sent = {
    'founding-list':'You’re on the list. We’ll email you about the updates you picked.',
    'classes-interest':'You’re on the class list. We’ll email you when registration opens.',
    contact:'Message received. We’ll follow up by email.',
    booking:'Request received. We’ll email you about availability and pricing.',
    apply:'Application received. We’ll review your work and follow up by email.'
  };
  for (const form of forms) {
    const button = form.querySelector('[type="submit"]');
    const output = form.querySelector('output');
    const type = form.dataset.panel;
    form.addEventListener('input', event => {
      if (event.target.setCustomValidity) event.target.setCustomValidity('');
      output.textContent = '';
    });
    form.addEventListener('submit',async event => {
      event.preventDefault();
      if (button.disabled) return;
      if (form === classes) classesChanged();
      const blank = Array.from(form.elements).find(el => el.required && !el.disabled && !el.value.trim());
      if (blank) blank.setCustomValidity('Please fill out this field.');
      if (!form.reportValidity()) return;
      const data = prepare(form);
      if (data._honeypot) return;
      rioAnalytics.start(form);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const controls = Array.from(form.querySelectorAll('input:enabled, select:enabled, textarea:enabled, button:enabled'));
      const label = button.textContent;
      controls.forEach(el => { el.disabled = true; });
      form.setAttribute('aria-busy','true');
      button.textContent = 'Sending…';
      output.textContent = '';
      output.classList.remove('rio-error');
      try {
        const response = await fetch(form.action,{
          method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'},
          body:JSON.stringify(data), signal:controller.signal
        });
        if (!response.ok) throw new Error('Delivery failed');
      } catch (error) {
        rioAnalytics.error(form);
        output.classList.add('rio-error');
        output.textContent = error.name === 'AbortError'
          ? 'We couldn’t confirm delivery. Your details are still here.'
          : 'We couldn’t send this. Your details are still here. Please try again.';
        return;
      } finally {
        clearTimeout(timeout);
        controls.forEach(el => { el.disabled = false; });
        form.removeAttribute('aria-busy');
        button.textContent = label;
      }
      rioAnalytics.confirmed(form);
      form.reset();
      const f = form.elements;
      if (form === booking) { f.format.value = data.format; matchRoster(data.artist); }
      if (form === list) { f.updates.value = data.updates; listChanged(); }
      if (form === classes) classesChanged();
      if (type === 'apply') f.role.value = data.role;
      if (type === 'contact') f.topic.value = data.topic;
      output.textContent = form === classes && data.gym_updates === 'Yes'
        ? 'You’re on the list for your classes and founding membership updates.' : sent[type];
    });
  }
})();

/* Reel media loads on demand. Only an explicit play counts as visitor intent. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const wrap of document.querySelectorAll('[data-reel]')) {
    const video = wrap.querySelector('video');
    const cover = wrap.querySelector('.rio-cover');
    const button = wrap.querySelector('.rio-preview');
    const note = wrap.querySelector('.rio-reel-note');
    const fields = {artist_id:wrap.dataset.reel};
    let visible = false, previewed = false, failed = false, auto = false, manual = false;
    let ready = false, finished = false, started = false, half = false;
    // Optional local cover; the performance stays playable if only the MP4 is present.
    cover.addEventListener('error', () => { cover.hidden = true; });
    if (cover.complete && !cover.naturalWidth) cover.hidden = true;
    video.muted = true;
    button.hidden = false;

    function fail() {
      if (failed) return;
      failed = true;
      wrap.classList.remove('is-playing');
      button.hidden = video.hidden = true;
      note.hidden = false;
      rioAnalytics.track('rio_reel_error',fields);
    }
    function start(automatic) {
      if (failed) return;
      auto = automatic;
      manual = !automatic;
      video.hidden = false;
      if (automatic) video.style.opacity = '0';
      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      if (!automatic) {
        video.style.opacity = '';
        video.focus({preventScroll:true});
        button.hidden = true;
      }
      const attempt = video.play();
      if (attempt) attempt.catch(err => {
        if (err.name === 'AbortError' || failed) return;
        if (err.name === 'NotSupportedError' || video.error) return fail();
        if (!ready) {
          video.hidden = true;
          button.hidden = false;
        }
      });
    }
    function sync() {
      if (failed) return;
      const inactive = document.hidden || !visible;
      const stop = document.documentElement.classList.contains('rio-motion-off') ||
        reduced.matches || navigator.connection?.saveData;
      if (inactive || (auto && stop)) {
        if (!video.paused) video.pause();
        return;
      }
      if (!previewed && !stop && !manual && !finished) {
        previewed = true;
        start(true);
      }
    }
    button.addEventListener('click', () => {
      rioAnalytics.track('rio_reel_play_click',fields);
      start(false);
    });
    video.addEventListener('playing', () => {
      if (document.hidden || (!visible && auto)) { video.pause(); return; }
      ready = true;
      video.style.opacity = '';
      button.hidden = true;
      video.hidden = false;
      note.hidden = true;
      wrap.classList.add('is-playing');
      if (!started) {
        rioAnalytics.track(auto ? 'rio_reel_preview' : 'rio_reel_start',fields);
        started = true;
      }
    });
    video.addEventListener('pause', () => {
      if (!video.ended) { manual = true; auto = false; }
    });
    video.addEventListener('play', () => {
      if (ready && !auto) {
        manual = true;
        if (!finished) rioAnalytics.track('rio_reel_resume',fields);
        else { finished = false; started = half = false; }
      }
    });
    video.addEventListener('volumechange',() => {
      if (!video.muted && video.volume > 0) {
        manual = true;
        auto = false;
        if (!video.dataset.unmuted) rioAnalytics.track('rio_reel_unmute',fields);
        video.dataset.unmuted = '1';
      }
    });
    video.addEventListener('timeupdate', () => {
      if (started && !half && video.duration && video.currentTime >= video.duration / 2) {
        half = true;
        rioAnalytics.track('rio_reel_half',{...fields,play_mode:auto?'preview':'manual'});
      }
    });
    video.addEventListener('ended', () => {
      finished = true;
      rioAnalytics.track('rio_reel_complete',{...fields,play_mode:auto?'preview':'manual'});
      auto = false;
      video.hidden = true;
      wrap.classList.remove('is-playing');
      button.hidden = false;
    });
    video.addEventListener('error',fail);
    if (window.IntersectionObserver) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= .35;
        sync();
      },{threshold:[0,.35]}).observe(wrap);
    } else visible = true;
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('rio:motion',sync);
    window.addEventListener('pagehide', () => { if (!video.paused) video.pause(); });
  }
})();

/* Trace each movement study once, only when it enters the viewport. */
(() => {
  const studies = document.querySelectorAll('.rio-studies-row li');
  if (!studies.length || !window.IntersectionObserver ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.intersectionRatio < .3) return;
      entry.target.classList.add('study-traced');
      observer.unobserve(entry.target);
    });
  }, {threshold:.3});
  studies.forEach(item => observer.observe(item));
})();

/* Move only the three points and the reflection, leaving the artwork static. */
(() => {
  'use strict';
  const stage = document.querySelector('.rio-constellation');
  if (!stage || !window.IntersectionObserver) return;
  const lights = Array.from(stage.querySelectorAll('[data-track]'), (node, i) => {
    const path = document.getElementById(node.dataset.track);
    return {node, path, length:path.getTotalLength(), period:[29, 33, 39][i]};
  });
  const reflection = stage.querySelector('.rio-reflection');
  let visible = false, frame = 0, elapsed = 0, previous = 0;
  function draw(now) {
    if (!previous || now - previous >= 33) {
      if (previous) elapsed += Math.min(100, now - previous) / 1000;
      previous = now;
      for (const {node,path,length,period} of lights) {
        const p = path.getPointAtLength(length * (elapsed % period) / period);
        node.setAttribute('transform','translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ')');
      }
      reflection.setAttribute('opacity',(.84 + .16 * Math.cos(elapsed * .82)).toFixed(3));
      reflection.setAttribute('transform','translate(' + (6 * Math.sin(elapsed * .55)).toFixed(2) + ' 0)');
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !document.hidden &&
        !document.documentElement.classList.contains('rio-motion-off')) frame = requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('rio:motion',sync);
})();

/* River Weave: three bundles of streamline curves behind the hero illustration. */
(() => {
  'use strict';
  const canvas = document.getElementById('river-weave');
  const hero = canvas?.closest('#hero');
  const button = document.getElementById('river-motion');
  const ctx = canvas?.getContext('2d');
  if (!hero || !ctx || !button || typeof Path2D === 'undefined' ||
      typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return;

  const art = hero.querySelector('.rio-emblem');
  const copy = hero.querySelector('.rio-hero-copy');
  const still = () => document.documentElement.classList.contains('rio-motion-off');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const colors = ['#38d7ca', '#54aec6', '#9cebd5'];
  let paused = still(), visible = false, dirty = true;
  let width, height, cx, cy, radius, base, mobile, first, inks;
  let goalX = 0, goalY = 0, x = 0, y = 0;
  let tick = 0, last = 0, next = 0, clock = 0;

  function measure() {
    const box = canvas.getBoundingClientRect();
    const frame = art?.getBoundingClientRect();
    const text = copy?.getBoundingClientRect();
    width = box.width;
    height = box.height;
    if (!width || !height) return;
    mobile = frame?.width && text ? frame.top >= text.bottom - 2 : width < 992;
    cx = frame?.width ? frame.left - box.left + frame.width / 2 : width * (mobile ? .5 : .77);
    cy = frame?.height ? frame.top - box.top + frame.height / 2 : height * (mobile ? .74 : .5);
    radius = Math.min((frame?.width || width * .29) * .64, height * .417, height - cy - 12);
    base = mobile ? cy + radius * .38 : Math.min(height * .93,
      Math.max(height * .85, (text ? text.bottom - box.top : 0) + 42));
    first = Math.min(cx * .58, cx - radius * 1.45);
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.8, Math.sqrt(2350000 / (width * height)));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.lineCap = 'round';
    const center = Math.min(1, Math.max(0, cx / width));
    inks = colors.map(shade => {
      const ink = ctx.createLinearGradient(0, 0, width, 0);
      ink.addColorStop(0, shade + '00');
      ink.addColorStop(center * .53, shade + (mobile ? '9e' : '54'));
      ink.addColorStop(center * .85, shade + 'cd');
      ink.addColorStop(center, shade + 'eb');
      ink.addColorStop(1, shade + '00');
      return ink;
    });
    dirty = false;
  }

  // A rising braid, a lower sweep and a folding loop share one point of arrival.
  // Fan the individual filaments at the bends; bring them back together at the crossings.
  function streamline(i, strand) {
    const a = clock * (.53 + i * .061) + i * 2.1;
    const b = Math.sin(a), c = Math.cos(a * .73 + i);
    const r = radius, drift = strand * r, lift = b * r;
    const X = cx + r * (.034 * x + .058 * c);
    const Y = cy + r * (.038 * y + .06 * b);
    const gap = mobile ? .45 : 1;
    const nearX = X - r * 1.12;
    const nearY = Y + r * (.51 + .17 * c) + drift * .15;
    const path = new Path2D();
    if (!mobile) {
      path.moveTo(-width * .07, base + r * .17 * c + drift * .7);
      path.bezierCurveTo(first * .28, base - .17 * lift - drift * .38,
        first * .69, base + .18 * lift + drift, first, base + .036 * lift - drift * .06);
      path.bezierCurveTo(first + (nearX - first) * .48, base - .047 * lift - drift * .35,
        nearX - r * .22, nearY + r * .17, nearX, nearY);
    } else {
      path.moveTo(-r * .6, base - .28 * lift + drift);
      path.bezierCurveTo(-r * .3, base - .28 * lift + drift,
        nearX - r * .25, nearY + r * .2, nearX, nearY);
    }
    if (i === 0) {
      path.bezierCurveTo(X - r * .82, nearY - r * .24, X - r * (.95 + .12 * c) - drift,
        Y - r * (.52 + .29 * b) + drift * .5, X - r * .24, Y - r * (.75 + .125 * b) + drift);
      path.bezierCurveTo(X + r * .39, Y - r * (.96 + .01 * b) + drift * 1.45,
        X + r * .56, Y + r * (.35 * c - .16) - drift * .52, width + r * .6, Y - r * (.35 - .43 * c) + drift);
    } else if (i === 1) {
      path.bezierCurveTo(X - r * .64, nearY - r * .37, X - r * .43, Y + r * (1 + .25 * b) + drift,
        X + r * .25, Y + r * (.58 + .19 * b) + drift * .58);
      path.bezierCurveTo(X + r * .82, Y + r * (.23 + .14 * b) + drift * .26,
        X + r * .91, Y - r * (.32 + .48 * c) - drift, width + r * .48, Y - r * (.2 + .42 * c));
    } else {
      const loop = .5 + .5 * Math.sin(clock * .34 + 1.07);
      const turn = X + r * (.37 + .31 * loop) - drift * .48;
      const high = Y - r * (.24 + .56 * loop) + drift;
      path.bezierCurveTo(X - r * .57, nearY - r * .43, turn - .04 * r, Y + r * .22 - drift,
        turn, Y - r * .29 - drift * .12);
      path.bezierCurveTo(turn + r * .045, high - r * .23, X - r * (.42 + .2 * loop) + drift, high - r * .22,
        X - r * (.46 + .18 * loop) + drift, Y - r * .15);
      path.bezierCurveTo(X - r * (.5 + .16 * loop) + drift, Y + r * (.46 + .2 * b),
        X + r * .4, Y + r * (.01 + .17 * b) - drift, width + r * .42, Y + r * (.69 + .2 * gap * b) + drift);
    }
    return path;
  }

  function draw() {
    if (dirty) measure();
    if (!width || !height || radius <= 0) return;
    ctx.clearRect(0, 0, width, height);
    const n = mobile ? 4 : 6;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = inks[i];
      const main = streamline(i, 0);
      ctx.globalAlpha = .054;
      ctx.lineWidth = mobile ? 6 : 10;
      ctx.stroke(main);
      ctx.lineWidth = .73;
      for (let j = -n; j <= n; ++j) {
        if (!j) continue;
        const f = j / n;
        ctx.globalAlpha = .34 * (1 - .87 * Math.abs(f));
        ctx.stroke(streamline(i, .17 * f * (1.04 + .23 * Math.sin(clock * .47 + i))));
      }
      ctx.lineWidth = i === 0 ? 1.5 : 1.1;
      ctx.globalAlpha = i === 0 ? .82 : .57;
      ctx.stroke(main);
      // A short glint travels along the path rather than orbiting as a separate particle.
      ctx.lineDashOffset = -((clock * (.14 + i * .025) + [1.9, .8, 3.7][i]) * radius % (radius * 2.25));
      ctx.setLineDash([radius * .31, radius * 1.94]);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .38;
      ctx.lineWidth = 1.55;
      ctx.stroke(main);
      ctx.globalCompositeOperation = 'source-over';
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (now >= next - .5) {
      const dt = last ? Math.min(80, now - last) : 0;
      clock += dt / 1000;
      last = now;
      next = (next && now - next < 1000 / 30 ? next : now) + 1000 / 30;
      const ease = 1 - Math.exp(-dt / 270);
      x += (goalX - x) * ease;
      y += (goalY - y) * ease;
      draw();
    }
    tick = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(tick);
    next = last = 0;
    if (!visible || document.hidden) return;
    if (paused) { if (dirty) draw(); }
    else tick = requestAnimationFrame(animate);
  }

  function resize() {
    dirty = true;
    if (paused && visible && !document.hidden) draw();
  }
  const observer = new ResizeObserver(resize);
  [canvas, art, copy].forEach(node => { if (node) observer.observe(node); });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('rio:motion', () => { paused = still(); sync(); });
  hero.addEventListener('pointermove', event => {
    if (paused || !fine.matches || event.pointerType === 'touch') return;
    const rect = hero.getBoundingClientRect();
    goalX = 2 * (event.clientX - rect.left) / rect.width - 1;
    goalY = 2 * (event.clientY - rect.top) / rect.height - 1;
  }, {passive: true});
  hero.addEventListener('pointerleave', () => { goalX = goalY = 0; });
  button.hidden = false;
  sync();
})();
