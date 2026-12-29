{
// ---- Edit projects here. Prices in AED. plan = a key from `plans` below. ----
const projects = [
  {name:'Marina Crest', area:'Dubai Marina', type:'Apartment', beds:'1 to 3', size:'720 to 1,640 sq ft', price:1850000, handover:'Q2 2029', months:30, plan:'6040', img:'marina', text:'Waterfront apartments a short walk from the promenade, with a shared pool deck and gym.'},
  {name:'Canal House', area:'Business Bay', type:'Apartment', beds:'Studio to 2', size:'430 to 1,180 sq ft', price:1200000, handover:'Q4 2028', months:24, plan:'8020', img:'bay', text:'Compact city homes close to Downtown, planned with both residents and landlords in mind.'},
  {name:'The Courtyard', area:'Jumeirah Village Circle', type:'Apartment', beds:'Studio to 2', size:'390 to 1,050 sq ft', price:750000, handover:'Q3 2028', months:21, plan:'post', img:'jvc', text:'A mid-rise building around a planted courtyard, with payments that continue after you move in.'},
  {name:'Parkside Row', area:'Dubai Hills Estate', type:'Townhouse', beds:'3 to 4', size:'2,100 to 2,750 sq ft', price:3400000, handover:'Q1 2029', months:27, plan:'6040', img:'townhouse', text:'Family townhouses with private gardens, near the park, schools and golf course.'},
  {name:'Lagoon Villas', area:'Dubai South', type:'Villa', beds:'4 to 5', size:'3,300 to 4,600 sq ft', price:4900000, handover:'Q4 2029', months:36, plan:'8020', img:'villa-white', text:'Detached villas with private pools and roof terraces in a new master community.'},
  {name:'Frond Residences', area:'Palm Jumeirah', type:'Villa', beds:'5 to 6', size:'6,200 to 8,400 sq ft', price:9800000, handover:'Q2 2030', months:42, plan:'6040', img:'villa-pool', text:'A small collection of large villas with full-height glazing and a pool beside the living rooms.'}
];
// Shares of the price in percent; `post` is spread over 24 months after handover.
const plans = {
  '6040':{name:'60/40', note:'60% before handover, 40% on handover', book:10, build:50, hand:40, post:0},
  '8020':{name:'80/20', note:'80% before handover, 20% on handover', book:20, build:60, hand:20, post:0},
  'post':{name:'Post-handover', note:'40% paid over two years after you get the keys', book:10, build:40, hand:10, post:40}
};
const budgets = [['', 'Any budget'], ['0-1500000', 'Up to AED 1.5M'], ['1500000-4000000', 'AED 1.5M to 4M'], ['4000000-99999999', 'Over AED 4M']];
const USD = 3.6725; // fixed AED to USD peg

const $ = id => document.getElementById(id);
const money = n => $('f-cur').value === 'USD'
  ? 'USD ' + Math.round(n / USD).toLocaleString('en-US')
  : 'AED ' + Math.round(n).toLocaleString('en-US');
const opts = (list, any) => `<option value="">${any}</option>` + list.map(x => `<option>${x}</option>`).join('');
const uniq = key => [...new Set(projects.map(p => p[key]))];

for (const pre of ['h', 'f']) {
  $(pre + '-area').innerHTML = opts(uniq('area'), 'All areas');
  $(pre + '-type').innerHTML = opts(uniq('type'), 'All types');
  $(pre + '-budget').innerHTML = budgets.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
}
$('interest').innerHTML = ['A home to live in', 'An investment property', 'Payment plan advice', ...projects.map(p => p.name)].map(x => `<option>${x}</option>`).join('');

function drawCards() {
  const [lo, hi] = ($('f-budget').value || '0-1e12').split('-').map(Number);
  const list = projects.filter(p => (!$('f-area').value || p.area === $('f-area').value)
    && (!$('f-type').value || p.type === $('f-type').value) && p.price >= lo && p.price <= hi);
  $('count').textContent = list.length + (list.length === 1 ? ' project' : ' projects');
  $('cards').innerHTML = list.map(p => `<article class="card">
    <img src="images/${p.img}.jpg" alt="Illustrative photo for ${p.name}" loading="lazy">
    <h3>${p.name}</h3><p>${p.type} in ${p.area}</p>
    <p class="price">From ${money(p.price)}</p>
    <p>${p.beds} bedrooms, ${plans[p.plan].name.toLowerCase()} plan, handover ${p.handover}</p>
    <button type="button" data-i="${projects.indexOf(p)}" aria-label="View details of ${p.name}">View details</button></article>`).join('')
    || '<p class="empty">No projects match these filters. Try another area or budget, or <a href="#contact">ask us</a> what is launching next.</p>';
}

function drawCalc() {
  const price = +$('price').value, months = +$('months').value;
  const p = plans[document.querySelector('[name=plan]:checked').value];
  $('priceout').textContent = money(price);
  $('monthsout').textContent = months + ' months';
  $('monthly').textContent = money(price * p.build / 100 / months);
  $('stages').innerHTML = [['On booking', p.book], [`During construction, over ${months} months`, p.build], ['On handover', p.hand], ['After handover, over 24 months', p.post]]
    .filter(s => s[1]).map(([t, pc]) => `<div class="stage"><div><span>${t} (${pc}%)</span><b>${money(price * pc / 100)}</b></div><div class="track"><i style="width:${pc}%"></i></div></div>`).join('');
  $('fee').textContent = `Allow a further ${money(price * .04)} for the 4% Dubai Land Department fee. Actual instalment dates are set by the developer.`;
}

function openDetail(p) {
  const plan = plans[p.plan];
  $('detailbody').innerHTML = `<img src="images/${p.img}.jpg" alt=""><div class="dbody">
    <div><h2 id="d-name">${p.name}</h2><p>${p.type} in ${p.area}</p></div><p>${p.text}</p>
    <dl><div><dt>Price from</dt><dd>${money(p.price)}</dd></div><div><dt>Bedrooms</dt><dd>${p.beds}</dd></div><div><dt>Size</dt><dd>${p.size}</dd></div><div><dt>Handover</dt><dd>${p.handover}</dd></div></dl>
    <p><strong>${plan.name} plan:</strong> ${plan.note}. Book with ${money(p.price * plan.book / 100)}.</p>
    <div class="row"><button class="btn" data-go="contact">Enquire about this project</button><button class="btn alt" data-go="plans">See payment stages</button><button class="btn alt" data-go="">Close</button></div></div>`;
  $('detail').showModal();
  $('detail').onclick = e => {
    if (e.target === $('detail')) return $('detail').close();
    const b = e.target.closest('[data-go]');
    if (!b) return;
    $('detail').close();
    if (b.dataset.go === 'contact') $('interest').value = p.name;
    if (b.dataset.go === 'plans') {
      $('price').value = p.price; $('months').value = p.months;
      $('plan-' + p.plan).checked = true; drawCalc();
    }
    if (b.dataset.go) $(b.dataset.go).scrollIntoView();
  };
}

$('planopts').innerHTML = Object.entries(plans).map(([k, p], i) => `<label for="plan-${k}"><input type="radio" name="plan" id="plan-${k}" value="${k}" ${i ? '' : 'checked'}>${p.name}<small>${p.note}</small></label>`).join('');

$('filters').onchange = () => { drawCards(); drawCalc(); };
$('filters').onsubmit = e => e.preventDefault();
$('calc').oninput = drawCalc;
$('calc').onsubmit = e => e.preventDefault();
$('cards').onclick = e => { const b = e.target.closest('[data-i]'); if (b) openDetail(projects[b.dataset.i]); };
$('herosearch').onsubmit = e => {
  e.preventDefault();
  for (const k of ['area', 'type', 'budget']) $('f-' + k).value = $('h-' + k).value;
  drawCards(); $('launches').scrollIntoView();
};
const setMenu = open => { $('nav').classList.toggle('open', open); $('menu').setAttribute('aria-expanded', open); };
$('menu').onclick = () => setMenu(!$('nav').classList.contains('open'));
$('nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
// Demo only: connect this to email, a CRM or WhatsApp before launch.
$('enquiry').onsubmit = e => {
  e.preventDefault();
  $('sent').textContent = 'This is a preview, so nothing was sent. On the live site, this request goes to the Primedale team.';
};

drawCards(); drawCalc();
}
