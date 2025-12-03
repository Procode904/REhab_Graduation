// ========== Navbar (mobile) ==========
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
if (hamburger && navMenu){
  hamburger.addEventListener('click', ()=>{
    navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
  });
}

// ========== Login (local demo) ==========
const loginForm = document.getElementById('loginForm');
const loginMsg = document.getElementById('loginMsg');
if (loginForm){
  loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = new FormData(loginForm);
    const email = (data.get('email') || '').toString().trim();
    const password = (data.get('password') || '').toString();
    if (password.length < 6){
      loginMsg.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
      loginMsg.style.color = '#c0392b';
      return;
    }
    // Save locally
    localStorage.setItem('aiPsych_user', JSON.stringify({ email, time: Date.now() }));
    loginMsg.textContent = 'تم تسجيل الدخول بنجاح! ✅';
    loginMsg.style.color = '#16a34a';
    setTimeout(()=>{ window.location.href = 'index.html'; }, 800);
  });
}

// ========== Quiz (Social Anxiety rough score) ==========
const quizForm = document.getElementById('quizForm');
const resultPanel = document.getElementById('resultPanel');
const scoreText = document.getElementById('scoreText');
const adviceBox = document.getElementById('adviceBox');

if (quizForm){
  quizForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = new FormData(quizForm);
    let sum = 0; let count = 0;
    for (const [k,v] of data.entries()){
      sum += Number(v || 0);
      count++;
    }
    // max per question = 4, 5 questions -> max 20
    const percent = Math.round((sum / (count * 4)) * 100);
    scoreText.textContent = `${percent}%`;
    adviceBox.innerHTML = '';

    const tags = [];
    if (percent <= 25){
      adviceBox.innerHTML = `
        <p>مؤشرك منخفض. استمر على عادات صحية مثل النوم الجيد والتنفس العميق.</p>
        <ul>
          <li>تمرين التنفّس 4–4–6 عند الحاجة.</li>
          <li>تواصل اجتماعي بسيط يوميًا (تحية، سؤال قصير).</li>
        </ul>`;
      tags.push('مؤشر منخفض','استمر!');
    } else if (percent <= 60){
      adviceBox.innerHTML = `
        <p>مؤشر متوسط. جرّب <strong>سلم التعرّض</strong> بخطوات صغيرة ومتدرّجة.</p>
        <ul>
          <li>اكتب 5 مواقف من الأسهل للأصعب.</li>
          <li>أعد بناء الأفكار السلبية إلى أفكار متوازنة.</li>
        </ul>`;
      tags.push('تعرّض تدريجي','أفكار متوازنة');
    } else {
      adviceBox.innerHTML = `
        <p>مؤشر مرتفع. أنشئ خطة يومية لطيفة واطّلع على التمارين. إذا كان الأثر كبيرًا على الحياة اليومية، يُفضّل استشارة مختص مرخّص.</p>
        <ul>
          <li>ابدأ بمواقف صغيرة جدًا وتكرار منظم.</li>
          <li>أعد تقييم الأفكار بعد كل موقف.</li>
        </ul>`;
      tags.push('ابدأ بصغير جدًا','استشر مختصًا عند الحاجة');
    }

    // Render tag chips
    const chips = document.createElement('div');
    tags.forEach(t=>{
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      chips.appendChild(span);
    });
    adviceBox.appendChild(chips);

    // store locally
    localStorage.setItem('aiPsych_lastScore', String(percent));
    resultPanel.classList.remove('hidden');
    resultPanel.scrollIntoView({behavior:'smooth', block:'center'});
  });
}

// ========== Courses: copy buttons ==========
document.querySelectorAll('[data-copy]').forEach(btn=>{
  btn.addEventListener('click', async ()=>{
    const txt = btn.getAttribute('data-copy') || '';
    try{
      await navigator.clipboard.writeText(txt);
      btn.textContent = 'تم النسخ ✔';
      setTimeout(()=>{ btn.textContent = 'انسخ الإرشادات'; }, 1200);
    }catch{
      alert('تعذر النسخ تلقائيًا. انسخ يدويًا من الرسالة المنبثقة:\n' + txt);
    }
  });
});

// ========== Chatbot (limited answers) ==========
const chatToggle = document.getElementById('chatToggle');
const chatbot = document.getElementById('chatbot');
const chatClose = document.getElementById('chatClose');
const chatForm = document.getElementById('chatForm');
const chatText = document.getElementById('chatText');
const chatBody = document.getElementById('chatBody');

function addMsg(text, who='bot'){
  const div = document.createElement('div');
  div.className = who === 'user' ? 'user' : 'bot';
  div.innerHTML = text;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

const ANSWERS = [
  {
    keys: ['ما هو الرهاب الاجتماعي','تعريف','الرهاب الاجتماعي','Social','تعريف الرهاب'],
    reply: 'الرهاب الاجتماعي هو قلق شديد من المواقف الاجتماعية أو من تقييم الآخرين. هدفنا هنا تقديم دعم مبسّط وتمارين لطيفة—وليس تشخيصًا طبيًا.'
  },
  {
    keys: ['تمارين','تمرين','أمارس','كيف أتعالج','علاج'],
    reply: 'تمارين مقترحة: 1) تنفّس 4–4–6، 2) سلم التعرّض التدريجي بخطوات صغيرة، 3) إعادة البناء المعرفي للأفكار السلبية. جرّب صفحة <a href="courses.html">التمارين</a>.'
  },
  {
    keys: ['نصيحة','سريعة','قلق'],
    reply: 'نصيحة سريعة: حدّد موقفًا صغيرًا اليوم (تحية قصيرة)، نفّذ ثم قيّم التجربة بعده بلطف. تذكّر: التدرّج أهم من المثالية.'
  },
  {
    keys: ['تسجيل','دخول','login','سجل'],
    reply: 'لتسجيل الدخول انتقل إلى صفحة <a href="login.html">تسجيل الدخول</a>. النظام تجريبي ومحلي.'
  },
  {
    keys: ['وداع','باي','مع السلامة'],
    reply: 'سعيد بمساعدتك! 🌟 لا تنسَ اللطف مع نفسك اليوم.'
  }
];

function findAnswer(msg){
  const m = msg.trim().toLowerCase();
  for (const a of ANSWERS){
    if (a.keys.some(k=> m.includes(k.toLowerCase()))) return a.reply;
  }
  return 'أنا بوت بسيط بإجابات محدودة 🙈 حاول كلمات مثل: "تعريف الرهاب الاجتماعي" أو "تمارين" أو "نصيحة سريعة".';
}

if (chatToggle && chatbot){
  chatToggle.addEventListener('click', ()=> chatbot.classList.toggle('hidden'));
}
if (chatClose && chatbot){
  chatClose.addEventListener('click', ()=> chatbot.classList.add('hidden'));
}
if (chatForm){
  chatForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const text = (chatText.value || '').trim();
    if (!text) return;
    addMsg(text,'user');
    const reply = findAnswer(text);
    setTimeout(()=> addMsg(reply,'bot'), 300);
    chatText.value = '';
  });
}

// On home: greet logged user
(function greet(){
  const u = localStorage.getItem('aiPsych_user');
  if (!u) return;
  try{
    const {email} = JSON.parse(u);
    const hero = document.querySelector('.hero .lead');
    if (hero) hero.insertAdjacentHTML('beforeend', ` <br><span class="muted">مرحبًا ${email} 👋</span>`);
  }catch{}
})();
