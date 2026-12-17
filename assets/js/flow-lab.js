/* The site collects requests. A product goes to checkout only via its hosted listing. */
(() => {
  'use strict';
  const config = window.flowLab;
  if (!Array.isArray(config?.items)) return;
  const find = selector => document.querySelector(selector);
  const grid = find('#lab-grid');
  const section = find('#releases');
  const alerts = section.querySelector('[data-panel="flow_lab"]');
  const training = section.querySelector('[data-panel="training_inquiry"]');
  const choices = new Map();
  const metrics = typeof rioAnalytics === 'undefined' ? null : rioAnalytics;
  const track = (name, id) => metrics?.track(name, {product_id:id});
  function shopUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password) return url;
    } catch {}
    return null;
  }
  const store = shopUrl(config.storeUrl);
  let hasProducts = false;
  let quoteItem = null;

  // Every alert has its own link, including when opened in a new tab.
  function addChoice(item, link) {
    const anchor = document.getElementById('notify-' + item.id) || document.createElement('span');
    anchor.id = 'notify-' + item.id;
    anchor.className = 'rio-stop';
    anchor.setAttribute('aria-hidden','true');
    section.prepend(anchor);
    link.href = '#' + anchor.id;
    link.setAttribute('aria-label','Notify me about ' + item.name);
    const label = document.createElement('label');
    const pick = document.createElement('input');
    pick.type = 'checkbox';
    pick.name = 'release';
    pick.value = item.id;
    label.append(pick,document.createTextNode(item.name));
    find('#lab-picks').append(label);
    choices.set(item.id, {pick, item});
  }

  function artwork(tile, item) {
    const art = tile.querySelector('.lab-image');
    const canvas = art.querySelector('canvas');
    canvas.dataset.print = item.print || 'weft';
    if (!item.image) return;
    const img = art.querySelector('img');
    const switcher = art.querySelector('.lab-angles');
    canvas.hidden = true;
    img.hidden = false;
    img.alt = item.alt || item.name;
    img.addEventListener('error', () => {
      switcher.hidden = true;
      if (img.getAttribute('src') !== item.image) {
        img.alt = item.alt || item.name;
        img.src = item.image;
      } else {
        img.hidden = true;
        canvas.hidden = false;
      }
    });
    img.src = item.image;
    if (!item.back) return;
    switcher.hidden = false;
    switcher.setAttribute('aria-label',item.name + ' view');
    const views = switcher.querySelectorAll('button');
    views.forEach((button,index) => button.addEventListener('click',() => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      views.forEach(view => view.setAttribute('aria-pressed',String(button === view)));
      img.alt = (index ? item.backAlt : item.alt) || item.name;
      img.src = index ? item.back : item.image;
      metrics?.track('rio_lab_view',{product_id:item.id, product_view:index?'back':'front'});
    }));
  }

  for (const item of config.items) {
    if (!item?.name || !/^[a-z][a-z0-9-]{0,38}$/.test(item.id || '') ||
        document.getElementById('item-' + item.id)) continue;
    const live = item.status === 'live';
    const inquiry = item.status === 'inquiry' && item.id === 'training';
    if (!live && !inquiry && item.status !== 'alert') continue;
    const url = shopUrl(item.url);
    if (live && (!store || !url || url.origin !== store.origin)) {
      console.warn('Check Flow Lab store and product URLs for', item.id);
      continue;
    }
    const tile = find('#lab-tile').content.firstElementChild.cloneNode(true);
    tile.id = 'item-' + item.id;
    const title = tile.querySelector('h3');
    title.textContent = item.name;
    title.id = 'name-' + item.id;
    tile.setAttribute('aria-labelledby',title.id);
    tile.querySelector('.lab-info p').textContent = item.description;
    artwork(tile,item);
    const action = tile.querySelector('a');
    if (live) {
      hasProducts = true;
      action.textContent = 'View in shop';
      action.href = url.href;
      action.setAttribute('aria-label','View ' + item.name + ' in shop');
      action.addEventListener('click',()=>track('rio_lab_shop',item.id));
    } else if (inquiry) {
      quoteItem = item;
      action.textContent = 'Request a quote';
      action.classList.remove('rio-outline');
      action.href = '#training';
    } else addChoice(item,action);
    grid.append(tile);
  }
  find('#lab-empty').hidden = !!grid.childElementCount;
  const heroAction = find('#lab-hero-contact');
  heroAction.hidden = section.hidden = !choices.size && !quoteItem;
  if (!quoteItem) {
    heroAction.textContent = 'Get release alerts';
    heroAction.href = '#releases';
  }
  if (hasProducts) {
    const shop = find('#lab-store');
    shop.href = store.href;
    shop.hidden = false;
    shop.addEventListener('click',()=>track('rio_lab_shop','collection'));
    find('#lineup').innerHTML = 'From the <span>lab.</span>';
  }
  if (section.hidden) return;

  const tabs = section.querySelector('.rio-choices');
  tabs.hidden = !choices.size || !quoteItem;
  const selected = () => Array.from(choices.values()).filter(({pick}) => pick.checked);
  const summary = find('#lab-summary');
  const intro = summary.textContent;
  function validatePicks() {
    if (!choices.size) return;
    const first = choices.values().next().value.pick;
    const picks = selected();
    first.setCustomValidity(picks.length ? '' : 'Select at least one collection.');
    if (!picks.length) summary.textContent = intro;
    else if (picks.length > 1) summary.textContent = 'We’ll email you about the ' + picks.length + ' collections you selected.';
    else if (picks[0].item.id === 'custom') summary.textContent = 'Get an email when Custom Made commissions open.';
    else summary.textContent = 'Get an email about new releases in ' + picks[0].item.name + '.';
  }
  function clearResult(form) {
    const output = form.querySelector('output');
    output.textContent = '';
    output.classList.remove('rio-error');
  }

  // Keep earlier links usable without adding duplicate choices to the form.
  const aliases = new Map([
    ['#staffs','#training'],
    ['#notify-swinging','#notify-flow-toys']
  ]);
  if (quoteItem) aliases.set('#notify-training','#training');
  const route = hash => aliases.get(hash) || hash;
  const isForm = hash => /^#(training$|releases$|notify-)/.test(route(hash));

  function updateProp() {
    const other = training.elements.other_prop;
    const custom = training.elements.prop.value === 'Other';
    find('#lab-other').hidden = other.disabled = !custom;
    other.required = custom;
    if (!custom) other.setCustomValidity('');
  }
  training.elements.prop.addEventListener('change', updateProp);
  updateProp();

  function activate(hash) {
    hash = route(hash);
    const choice = hash.startsWith('#notify-') && choices.get(hash.slice(8));
    const showTraining = !choices.size || (!!quoteItem && hash === '#training');
    training.hidden = find('#lab-training-copy').hidden = !showTraining;
    alerts.hidden = find('#lab-alert-copy').hidden = showTraining;
    tabs.querySelectorAll('a').forEach(a => {
      if (a.hash === (showTraining ? '#training' : '#releases')) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    if (choice && !alerts.hasAttribute('aria-busy')) {
      choice.pick.checked = true;
      clearResult(alerts);
    }
    validatePicks();
  }
  activate(location.hash);
  window.addEventListener('pageshow', () => { updateProp(); validatePicks(); });
  window.addEventListener('hashchange', () => {
    if (isForm(location.hash)) activate(location.hash);
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.altKey ||
        event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!isForm(link.hash)) return;
    const hash = route(link.hash);
    activate(hash);
    if (tabs.contains(link)) {
      metrics?.track('rio_form_select',{form_type:hash === '#training' ? 'training_inquiry' : 'flow_lab',placement:'releases'});
    } else if (hash !== '#releases') {
      track('rio_lab_interest',hash === '#training' ? 'training' : hash.slice(8));
    }
  });

  function prepare(form, fields, items) {
    const quote = form === training;
    const inquiry = quote ? 'Flow Lab training inquiry' : 'Flow Lab release alerts';
    const payload = {
      inquiry,
      email:fields.get('email').trim(),
      products:items.map(item => item.name).join(', '),
      product_ids:items.map(item => item.id).join(', '),
      flow_lab_updates:quote ? 'No' : 'Yes',
      gym_updates:'No', open_flow_updates:'No', class_updates:'No',
      email_permission:quote ? 'Reply to this quote request only' : 'Release notices for selected Flow Lab collections only',
      _honeypot:'', _email:{subject:'The Rio Flows | ' + inquiry}
    };
    if (quote) {
      for (const field of ['prop','material','quantity','location','name','message']) {
        payload[field] = fields.get(field).trim();
      }
      if (payload.prop === 'Other') payload.other_prop = fields.get('other_prop').trim();
    }
    return payload;
  }

  for (const form of [alerts,training]) {
    const submit = form.querySelector('[type="submit"]');
    const label = submit.textContent;
    const output = form.querySelector('output');
    form.addEventListener('input',event => {
      event.target.setCustomValidity('');
      clearResult(form);
      if (form === alerts) validatePicks();
    });
    form.addEventListener('submit',async event => {
      event.preventDefault();
      if (submit.disabled || form.hidden) return;
      if (form === training) updateProp();
      validatePicks();
      const blank = Array.from(form.elements).find(el => el.required && !el.disabled && !el.value.trim());
      if (blank) blank.setCustomValidity('Please fill out this field.');
      if (!form.reportValidity()) return;
      const fields = new FormData(form);
      if (fields.get('_honeypot')) return;
      const items = form === training ? [quoteItem] : selected().map(choice => choice.item);
      if (!items.length) return;
      const payload = prepare(form,fields,items);
      metrics?.start(form);
      clearResult(form);
      const controller = new AbortController();
      const timer = setTimeout(()=>controller.abort(),20000);
      const controls = form.querySelectorAll('input:enabled, select:enabled, textarea:enabled, button:enabled');
      controls.forEach(el=>{ el.disabled = true; });
      form.setAttribute('aria-busy','true');
      submit.textContent = 'Sending…';
      try {
        const response = await fetch(form.action,{
          method:'POST',body:JSON.stringify(payload),signal:controller.signal,
          headers:{'Content-Type':'application/json',Accept:'application/json'}
        });
        if (!response.ok) throw new Error('Unable to send');
      } catch (err) {
        output.classList.add('rio-error');
        output.textContent = err.name === 'AbortError' ? 'Delivery is unconfirmed. Your details are still here.' :
          'Couldn’t send your request. Please try again.';
        metrics?.error(form);
        return;
      } finally {
        clearTimeout(timer);
        controls.forEach(el=>{ el.disabled = false; });
        form.removeAttribute('aria-busy');
        submit.textContent = label;
      }
      metrics?.confirmed(form);
      form.reset();
      if (form === training) updateProp();
      validatePicks();
      output.textContent = form === training ? 'Request received. We’ll email you about pricing and timing.' :
        'You’re on the list for ' + payload.products + '.';
      if (form === alerts) items.forEach(item=>track('rio_lab_signup',item.id));
    });
  }
})();
