// ── Data Store ──
const registrations = [];

// ── Utils ──
const $ = id => document.getElementById(id);

function setErr(field, msg) {
  const errEl = $(`err-${field}`);
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.toggle('show', !!msg);

  // Find input inside .input-wrap or plain textarea
  const wrap = errEl.closest('.field')?.querySelector('input, select, textarea');
  if (wrap) {
    wrap.classList.toggle('error', !!msg);
    if (!msg) wrap.classList.add('valid');
    else wrap.classList.remove('valid');
  }
}

const clearErr = f => setErr(f, '');

// ── Password Toggle ──
function togglePw(id, btn) {
  const inp = $(id);
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = 'Hide'; }
  else { inp.type = 'password'; btn.textContent = 'Show'; }
}

// ── Password Strength ──
$('password').addEventListener('input', () => {
  const v = $('password').value;
  const fill = $('strength-fill');
  const label = $('strength-label');

  const levels = [
    { pct: 25,  color: '#f16b6b', text: 'Weak' },
    { pct: 50,  color: '#f5b942', text: 'Fair' },
    { pct: 75,  color: '#4f9cf9', text: 'Good' },
    { pct: 100, color: '#43e8b0', text: 'Strong' },
  ];

  let score = 0;
  if (v.length >= 8)             score++;
  if (/[A-Z]/.test(v))           score++;
  if (/[0-9]/.test(v))           score++;
  if (/[^A-Za-z0-9]/.test(v))   score++;

  if (!v) { fill.style.width = '0%'; label.textContent = ''; return; }

  const { pct, color, text } = levels[score - 1] || levels[0];
  fill.style.width   = pct + '%';
  fill.style.background = color;
  label.textContent  = text;
  label.style.color  = color;
});

// ── Char Counter ──
$('message').addEventListener('input', () => {
  const len = Math.min($('message').value.length, 500);
  $('char-count').textContent = len;
  if ($('message').value.length > 500) {
    $('message').value = $('message').value.substring(0, 500);
  }
});

// ── Section Navigation ──
let currentSection = 1;

function goToSection(next) {
  // Validate current before moving forward
  if (next > currentSection) {
    if (!validateSection(currentSection)) return;
  }

  const prev = currentSection;
  $(`section-${prev}`).classList.remove('active');
  $(`section-${next}`).classList.add('active');
  currentSection = next;

  // Update step indicators
  document.querySelectorAll('.step').forEach(s => {
    const n = +s.dataset.step;
    s.classList.remove('active', 'done');
    if (n === next) s.classList.add('active');
    if (n < next)  s.classList.add('done');
  });

  // Update step lines
  document.querySelectorAll('.step-line').forEach((line, i) => {
    line.classList.toggle('done', i < next - 1);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Section-wise Validation ──
function validateSection(sec) {
  if (sec === 1) return validatePersonal();
  if (sec === 2) return validateAcademic();
  return true;
}

function validatePersonal() {
  let ok = true;

  const name = $('fullName').value.trim();
  if (!name) { setErr('fullName', 'Full name is required'); ok = false; }
  else if (name.length < 3) { setErr('fullName', 'Name must be at least 3 characters'); ok = false; }
  else clearErr('fullName');

  const email = $('email').value.trim();
  if (!email) { setErr('email', 'Email is required'); ok = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('email', 'Enter a valid email'); ok = false; }
  else clearErr('email');

  const pw = $('password').value;
  if (!pw) { setErr('password', 'Password is required'); ok = false; }
  else if (pw.length < 8) { setErr('password', 'Must be at least 8 characters'); ok = false; }
  else clearErr('password');

  const cpw = $('confirmPassword').value;
  if (!cpw) { setErr('confirmPassword', 'Please confirm your password'); ok = false; }
  else if (cpw !== pw) { setErr('confirmPassword', 'Passwords do not match'); ok = false; }
  else clearErr('confirmPassword');

  const phone = $('phone').value.trim();
  if (!phone) { setErr('phone', 'Phone number is required'); ok = false; }
  else if (!/^[+]?[\d\s\-()]{7,15}$/.test(phone)) { setErr('phone', 'Enter a valid phone number'); ok = false; }
  else clearErr('phone');

  const gender = document.querySelector('input[name="gender"]:checked');
  if (!gender) { setErr('gender', 'Please select your gender'); ok = false; }
  else clearErr('gender');

  return ok;
}

function validateAcademic() {
  let ok = true;

  const course = $('course').value;
  if (!course) { setErr('course', 'Please select a course'); ok = false; }
  else clearErr('course');

  const hobbies = [...document.querySelectorAll('#hobbies-group input:checked')];
  if (!hobbies.length) { setErr('hobbies', 'Select at least one hobby'); ok = false; }
  else clearErr('hobbies');

  return ok;
}

function validateAbout() {
  const msg = $('message').value.trim();
  if (!msg) { setErr('message', 'Please write something about yourself'); return false; }
  if (msg.length < 20) { setErr('message', 'Write at least 20 characters'); return false; }
  clearErr('message');
  return true;
}

// ── Submit ──
$('regForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!validateAbout()) return;

  const data = {
    name:    $('fullName').value.trim(),
    email:   $('email').value.trim(),
    phone:   $('phone').value.trim(),
    gender:  document.querySelector('input[name="gender"]:checked')?.value,
    course:  $('course').value,
    hobbies: [...document.querySelectorAll('#hobbies-group input:checked')].map(h => h.value),
    message: $('message').value.trim(),
    timestamp: new Date().toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
  };

  registrations.push(data);
  renderSubmissions();
  showToast();

  // Reset form & go back to step 1
  $('regForm').reset();
  $('strength-fill').style.width = '0%';
  $('strength-label').textContent = '';
  $('char-count').textContent = '0';
  document.querySelectorAll('.valid, .error').forEach(el => el.classList.remove('valid', 'error'));
  goToSection(1);
});

// ── Render Submissions ──
function renderSubmissions() {
  const panel = $('submissions-panel');
  const list  = $('submissions-list');
  panel.style.display = 'block';
  $('count-badge').textContent = registrations.length + (registrations.length === 1 ? ' enrolled' : ' enrolled');

  list.innerHTML = [...registrations].reverse().map(r => `
    <div class="sub-card">
      <div class="sub-top">
        <div class="sub-name">🎓 ${r.name}</div>
        <div class="sub-course-tag">${r.course}</div>
      </div>
      <div class="sub-meta">
        <div class="sub-item"><span class="key">Email</span><span class="val">${r.email}</span></div>
        <div class="sub-item"><span class="key">Phone</span><span class="val">${r.phone}</span></div>
        <div class="sub-item"><span class="key">Gender</span><span class="val">${r.gender}</span></div>
      </div>
      <div class="sub-hobbies">
        ${r.hobbies.map(h => `<span class="hobby-tag">${h}</span>`).join('')}
      </div>
      <div class="sub-msg-box">"${r.message}"</div>
      <span class="sub-ts">Registered on ${r.timestamp}</span>
    </div>
  `).join('');

  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Toast ──
function showToast() {
  const t = $('toast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// ── Live blur validation ──
['fullName','email','phone','confirmPassword'].forEach(id => {
  $(id)?.addEventListener('blur', validatePersonal);
});
$('course')?.addEventListener('change', validateAcademic);
$('message')?.addEventListener('blur', validateAbout);