
async function fetchJSON(url){
  const res = await fetch(url);
  if(!res.ok) throw new Error('Request failed');
  return res.json();
}

function el(tag, cls, text){
  const e = document.createElement(tag);
  if(cls) e.className = cls;
  if(text) e.textContent = text;
  return e;
}

document.addEventListener('DOMContentLoaded', async () => {
  // Year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // Populate clients
  try {
    const { clients } = await fetchJSON('/api/clients');
    const wrap = document.getElementById('clientList');
    clients.forEach(c => wrap.appendChild(el('span','chip',c)));
  } catch (e) { console.warn('Clients failed', e); }

  // Populate strengths
  try {
    const { strengths } = await fetchJSON('/api/strengths');
    const wrap = document.getElementById('strengthList');
    strengths.forEach(s => {
      const card = el('div','card');
      card.appendChild(el('h4','',s.split('(')[0].trim()));
      if(s.includes('(')){
        const small = el('p','', '(' + s.split('(').slice(1).join('('));
        small.style.color = '#9ca3af';
        card.appendChild(small);
      }
      wrap.appendChild(card);
    });
  } catch (e) { console.warn('Strengths failed', e); }

  // Contact form handling
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    status.textContent = 'Sending...';
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    try {
      const res = await fetch('/api/contact', {
        method:'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if(data.ok){
        status.textContent = data.message || 'Message sent!';
        form.reset();
      } else {
        status.textContent = data.error || 'Something went wrong.';
      }
    } catch(err){
      status.textContent = 'Network error. Please try later.';
    }
  });
});
