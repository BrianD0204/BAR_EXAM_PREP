/* Bar Study Studio • static, dependency-free study site.
   The question bank is original educational content, not official or licensed NCBE items.
   Data is stored locally in this browser only. */
(() => {
  'use strict';
  const CORE_BANK = Array.isArray(window.BAR_QUESTIONS) ? window.BAR_QUESTIONS : [];
  const NOTES_BANK = Array.isArray(window.MEE_STUDY_QUESTIONS) ? window.MEE_STUDY_QUESTIONS : [];
  const BANK = [...CORE_BANK, ...NOTES_BANK];
  const MEE_NOTES = Array.isArray(window.MEE_RULE_PAGES) ? window.MEE_RULE_PAGES : [];
  const MEE_SUBJECTS = [...new Set(MEE_NOTES.map(p => p.subject))];
  const MEE_PAGES_BY_NO = Object.fromEntries(MEE_NOTES.map(p => [p.page, p]));
  const BY_ID = Object.fromEntries(BANK.map(q => [q.id, q]));
  const SUBJECTS = [...new Set(BANK.map(q => q.subject))];
  const KEY = 'bar-study-studio-bd-2026-v1';
  const DEFAULT_EXAM_DATE = '2027-02-23'; // First day of the February 23–24, 2027 New York bar exam.
  const INITIAL_TASKS = ['Practice at least 25 MBE questions', 'Review missed or flagged questions', 'Outline one timed essay', 'Complete one flashcard session', 'Practice MPT organization'];
  const DEFAULT = {theme:'light',attempts:{},flags:[],days:{},session:null,writing:{},planner:{examDate:'',dailyGoal:25,tasks:INITIAL_TASKS.map((title,index)=>({id:`base-${index}`,title,done:false}))}};
  const PROMPTS = [
    {id:'mee-contracts',name:'Contracts essay',type:'MEE practice',minutes:30,task:'A restaurant contracts in writing with a chef for a custom oven to be delivered by June 1 for $8,000. The supplier knows that the opening is June 5. On May 29, the supplier clearly states the oven will never be delivered. The chef immediately rents a substitute for $2,000 more and loses an unusually large private-event booking.',instruction:'Analyze the supplier’s breach, whether the chef had to wait until June 1, and potential direct and consequential damages.',checks:['Contract formation and obligations','Anticipatory repudiation','Cover and expectation damages','Foreseeability and proof of consequential losses','Mitigation']},
    {id:'mee-torts',name:'Torts essay',type:'MEE practice',minutes:30,task:'A delivery driver sends a text while driving, runs a stop sign, and strikes a cyclist. The cyclist has a rare bone condition, making the injuries unusually severe. The driver was making a scheduled delivery for an employer.',instruction:'Discuss the driver’s negligence, the cyclist’s damages, and possible employer liability.',checks:['Duty and reasonable care','Breach and causation','Foreseeability and proximate cause','Eggshell plaintiff rule','Respondeat superior']},
    {id:'mee-civpro',name:'Civil Procedure essay',type:'MEE practice',minutes:30,task:'A Connecticut resident sues a New York business for $150,000 in a federal district court in New York arising from a Connecticut accident. The business has its headquarters in New York but the accident witnesses live in Connecticut.',instruction:'Assess federal jurisdiction, personal jurisdiction, venue and possible transfer.',checks:['Diversity jurisdiction','General personal jurisdiction','Venue requirements','Transfer for convenience','Relevant factual gaps']},
    {id:'mee-evidence',name:'Evidence essay',type:'MEE practice',minutes:30,task:'In a car crash case, a witness testifies that the light was green. The opposing party offers the witness’s earlier sworn deposition stating the light was red. A nearby shop also offers its regularly kept time-stamped transaction log.',instruction:'Analyze admissibility, permissible uses and required evidentiary foundations.',checks:['Relevance and Rule 403','Prior inconsistent sworn statement','Impeachment versus substantive use','Business-records exception','Authentication and foundation']},
    {id:'mee-crim',name:'Criminal law essay',type:'MEE practice',minutes:30,task:'Two people agree to rob a bank. One acts as a lookout. Before they take money, a police officer arrests them while the other participant attempts to force open the bank door. Officers later question the lookout in custody without Miranda warnings.',instruction:'Analyze inchoate offenses, accomplice theory, and admissibility of statements.',checks:['Conspiracy','Attempt and substantial step','Accomplice liability','Custody and interrogation','Suppression and its scope']},
    {id:'mee-property',name:'Real Property essay',type:'MEE practice',minutes:30,task:'An owner deeds one parcel to a buyer without recording. The owner then purports to sell the same parcel to a second buyer who paid value and had no actual knowledge of the first deed. A visible driveway used by the first buyer crosses the parcel.',instruction:'Analyze the outcome under notice and race-notice recording statutes.',checks:['Nature of the competing interests','Recording statute distinctions','Bona fide purchaser','Inquiry notice from visible use','Effect of recording order']},
    {id:'mee-conlaw',name:'Constitutional Law essay',type:'MEE practice',minutes:30,task:'A city allows speakers to discuss public issues in a park, but it denies permits to organizations opposing the mayor while granting permits to the mayor’s supporters. The city argues that the rule keeps the park calm.',instruction:'Analyze the free-speech issues and whether the government’s justification is adequate.',checks:['State action and forum category','Viewpoint discrimination','Standard of review','Time/place/manner alternatives','Appropriate relief']},
    {id:'mee-business',name:'Business Associations essay',type:'MEE practice',minutes:30,task:'A director of a small corporation approves a contract with a company she secretly owns. She does not disclose her interest to the board. The contract price is higher than comparable market rates.',instruction:'Identify possible fiduciary-duty concerns, procedural safeguards and remedies. Consult official outlines for jurisdiction-specific details.',checks:['Duty of loyalty and conflicts','Disclosure and approval','Fairness of the transaction','Possible business judgment limitations','Potential relief']},
    {id:'mpt-client',name:'Client memo skills drill',type:'MPT-style exercise',minutes:90,task:'You represent a small nonprofit seeking guidance after a vendor missed a critical delivery date. The client has a short contract and conflicting emails. Prepare an objective internal memo identifying key facts, questions to investigate and potential client advice. This is a skills drill, not a complete official MPT file and library.',instruction:'Draft an organized memorandum with Question Presented, Brief Answer, Facts, Analysis and Conclusion. Explicitly identify missing facts rather than inventing them.',checks:['Follow the requested work product','Organize facts chronologically','Separate rules from application','Address favorable and unfavorable facts','Conclude with actionable next steps']},
    {id:'mpt-persuasive',name:'Persuasive brief skills drill',type:'MPT-style exercise',minutes:90,task:'A community organization requests a preliminary injunction against a city permit denial. Draft a short persuasive argument based on the hypothetical speech principles provided in your course. This is not a complete official MPT library or file.',instruction:'Prepare a brief with a requested remedy, clear headings, rule statements and counterarguments. Verify governing law from authorized materials.',checks:['Identify requested relief','Make rule-based arguments','Apply facts to the governing test','Anticipate the city’s response','Finish with a concise conclusion']}
  ];
  const TITLES = {mee:'MEE rule library',dashboard:'Your study dashboard',practice:'Question bank',flashcards:'Flashcard review',writing:'Essay & MPT lab',planner:'Study planner',resources:'Official resources'};
  const esc = s => String(s??'').replace(/[&<>"']/g, a => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
  const $ = sel => document.querySelector(sel);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e) { saved = {}; }
  const state = {...DEFAULT,...saved};
  state.attempts ||= {}; state.flags ||= []; state.days ||= {}; state.writing ||= {};
  state.mee = {...{reviewed:[],starred:[]},...(state.mee||{})};
  if(!Array.isArray(state.mee.reviewed)) state.mee.reviewed=[];
  if(!Array.isArray(state.mee.starred)) state.mee.starred=[];
  state.planner = {...DEFAULT.planner,...state.planner};
  if(!Array.isArray(state.planner.tasks)) state.planner.tasks = DEFAULT.planner.tasks;
  let page = 'dashboard';
  let config = {source:'core',subject:'All subjects',status:'All questions',size:25,mode:'practice',minutes:45};
  let flash = {source:'core',subject:'All subjects',index:0,back:false};
  const meeView = {subject:'All subjects',search:'',starredOnly:false,unreviewedOnly:false,page:MEE_NOTES[0]?.page||1};
  let writingId = PROMPTS[0].id;
  let writingOpenChecklist = false;
  let writingTimer = {id:null,end:0,left:0,paused:true};
  const store = () => { try {localStorage.setItem(KEY,JSON.stringify(state))} catch(e) {/* works without persistence if blocked */} };
  const today = () => new Date().toLocaleDateString('en-CA');
  const shuffle = arr => {const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const percentage = (n,d) => d ? Math.round(100*n/d) : 0;
  const minutesToClock = ms => {const s=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`};
  const answered = () => Object.keys(state.attempts).filter(id=>!!BY_ID[id]);
  const totalCorrect = () => answered().filter(id=>state.attempts[id].correct).length;
  const addActivity = () => {const d=today();state.days[d]=(state.days[d]||0)+1};
  const subjectsFor = source => [...new Set((source==='core'?CORE_BANK:source==='mee'?NOTES_BANK:BANK).map(q=>q.subject))];
  const subjectOptions = (selected,source='all') => ['All subjects',...subjectsFor(source)].map(s=>`<option value="${esc(s)}" ${s===selected?'selected':''}>${esc(s)}</option>`).join('');
  const sourceOptions = (id,selected) => control(id,'Question source', [['core',`Core MBE bank (${CORE_BANK.length})`],['mee',`MEE rule notes (${NOTES_BANK.length})`],['all',`Both banks (${BANK.length})`]], selected);
  const sourceTag = q => q?.source==='mee'?`<span class="badge">MEE notes · p. ${Number(q.sourcePage)}</span>`:`<span class="badge">Core MBE bank</span>`;
  const sourceLink = q => q?.source==='mee'?`<a class="source-link" href="MEE_Rule_Statements_Source.pdf#page=${Number(q.sourcePage)}" target="_blank" rel="noopener">Review original notes · page ${Number(q.sourcePage)} ↗</a>`:'';
  const control = (name,title,options,selected) => `<div class="field"><label for="${name}">${title}</label><select id="${name}">${options.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(selected)?'selected':''}>${esc(o[1])}</option>`).join('')}</select></div>`;
  const countSubject = subject => BANK.filter(q=>q.subject===subject).length;
  const stat = (label,num,foot) => `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-num">${num}</div><div class="stat-foot">${foot}</div></div>`;
  // Use calendar days rather than elapsed milliseconds so DST changes don't shift the count.
  const examCountdown = () => {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(state.planner.examDate || '') ? state.planner.examDate : DEFAULT_EXAM_DATE;
    const [year, month, day] = date.split('-').map(Number);
    const now = new Date();
    const remaining = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    const dateLabel = date === DEFAULT_EXAM_DATE ? 'February 23–24, 2027' : new Intl.DateTimeFormat('en-US', {month:'long',day:'numeric',year:'numeric'}).format(new Date(year,month-1,day));
    if (remaining > 0) return {value:String(remaining), label:remaining===1?'day to the exam':'days to the exam', dateLabel, remaining};
    if (remaining === 0) return {value:'Today',label:'the exam begins!', dateLabel, remaining};
    if (date === DEFAULT_EXAM_DATE && remaining === -1) return {value:'Day 2',label:'of the bar exam',dateLabel,remaining};
    return {value:'♥', label:'exam date has passed', dateLabel, remaining};
  };

  function setTheme(theme){state.theme=theme==='dark'?'dark':'light';document.documentElement.dataset.theme=state.theme;$('#themeIcon').textContent=state.theme==='dark'?'☀':'☾';$('#themeText').textContent=state.theme==='dark'?'Light mode':'Dark mode';$('#themeToggle').setAttribute('aria-label',`Switch to ${state.theme==='dark'?'light':'dark'} mode`);store()}
  function navigate(next){page=next;document.querySelectorAll('[data-page]').forEach(b=>{const active=b.dataset.page===page;b.classList.toggle('active',active);active?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});$('#pageTitle').textContent=TITLES[page]||'Bar Study Studio';render();window.scrollTo({top:0,behavior:'smooth'})}
  function render(){const root=$('#content');root.innerHTML=({dashboard:dashboard,practice:practice,flashcards:flashcards,mee:meeLibrary,writing:writing,planner:planner,resources:resources}[page]||dashboard)();updateClock()}
  function dashboard(){
    const attempted=answered().length, correct=totalCorrect(), flagged=state.flags.filter(x=>BY_ID[x]).length;
    const goal=Number(state.planner.dailyGoal)||25, doneToday=state.days[today()]||0;
    const subjectRows=SUBJECTS.map(s=>{let a=answered().filter(id=>BY_ID[id].subject===s), c=a.filter(id=>state.attempts[id].correct).length;return `<div class="subject-row"><span class="label">${esc(s)}</span><div class="progress"><span style="width:${percentage(a.length,countSubject(s))}%"></span></div><span class="count">${a.length}/${countSubject(s)}</span></div>`}).join('');
    const countdown = examCountdown();
    return `<section class="intro-panel"><div class="intro-copy"><div class="eyebrow">YOUR STUDY SPACE</div><h2>A little progress, every day.</h2><p>Practice all seven MBE subjects plus questions drawn from the MEE rule notes, review missed topics, and build confidence with writing drills.</p><p class="love-message">I love you <span aria-hidden="true">♥</span></p><div class="btn-row" style="margin-top:20px"><button class="btn" data-action="go-practice">Start practicing →</button><button class="btn" data-action="go-planner">View study plan</button></div></div><div class="intro-countdown" aria-label="Countdown to the bar exam"><div class="countdown-kicker">♥ BAR EXAM COUNTDOWN</div><div class="countdown-value" id="countdownValue">${countdown.value}</div><div class="countdown-label" id="countdownLabel">${countdown.label}</div><div class="countdown-date" id="countdownDate">${countdown.dateLabel}</div></div></section>
    <div class="overview-grid">${stat('Questions attempted',attempted,'of ${BANK.length} practice prompts')}${stat('Accuracy',percentage(correct,attempted)+'%','on last attempts')}${stat('Flagged for review',flagged,'save tricky questions')}${stat('Study days',Object.keys(state.days).length,'with practice activity')}</div>
    <div class="two-col"><section class="card"><div class="panel-head"><h2>Subject coverage</h2><span class="muted micro">280 core MBE · ${NOTES_BANK.length} MEE notes</span></div>${subjectRows}<div class="sticky-note">Core MBE items include scenario and rule questions; MEE-notes questions include source-page references.</div></section><section class="card"><h2>Today's focus</h2><p>${doneToday} of ${goal} questions practiced today</p><div class="progress" style="height:11px;margin:15px 0"><span style="width:${Math.min(100,percentage(doneToday,goal))}%"></span></div><div class="action-tile"><strong>Review what needs work</strong><p>Start a session from missed or flagged questions.</p><button class="btn small" data-action="review-missed">Review missed →</button></div><div class="action-tile"><strong>MEE notes question practice</strong><p>${NOTES_BANK.length} new questions based on the MEE notes, with explanations and source pages.</p><div class="btn-row"><button class="btn small" data-action="practice-mee">Practice MEE questions →</button><button class="btn small" data-action="go-mee">Read rule notes</button></div></div><div class="action-tile"><strong>Write under time pressure</strong><p>Practice essay structure and MPT-style skills drills.</p><button class="btn small" data-action="go-writing">Open writing lab →</button></div></section></div>
    `;
  }
  function candidates(){let pool=BANK.filter(q=>(config.source==='all'||(config.source==='core'?q.source!=='mee':q.source==='mee')) && (config.subject==='All subjects'||q.subject===config.subject));
    if(config.status==='Unanswered')pool=pool.filter(q=>!state.attempts[q.id]);
    if(config.status==='Missed')pool=pool.filter(q=>state.attempts[q.id]&&!state.attempts[q.id].correct);
    if(config.status==='Flagged')pool=pool.filter(q=>state.flags.includes(q.id));
    return pool;
  }
  function practice(){return state.session?sessionView():practiceSetup()}
  function practiceSetup(){const available=candidates().length;return `<div class="card wide-gap"><div class="panel-head"><h2>Build a practice session</h2><span class="badge">${available} matching questions</span></div><p>Choose a question source, subject, and pace. Study mode reveals explanations immediately; exam mode shows them after submission. Notes-based questions link back to the source PDF.</p>
    <div class="form-grid">${sourceOptions('sourceSelect',config.source)}<div class="field"><label for="subjectSelect">Subject</label><select id="subjectSelect">${subjectOptions(config.subject,config.source)}</select></div>
    ${control('statusSelect','Question selection',[['All questions','All questions'],['Unanswered','Unanswered'],['Missed','Previously missed'],['Flagged','Flagged for review']],config.status)}
    ${control('sizeSelect','Session length',[[10,'10 questions'],[25,'25 questions'],[50,'50 questions'],[100,'100 questions'],[200,'200-question mock']],config.size)}
    ${control('modeSelect','Answer reveal',[['practice','Study mode'],['exam','Exam mode (reveal at end)']],config.mode)}</div>
    <div class="form-footer"><div class="field" style="max-width:240px;width:100%"><label for="minutesSelect">Timer (minutes; 0 = untimed)</label><input id="minutesSelect" type="number" min="0" max="999" value="${config.minutes}"></div><button class="btn primary" data-action="start" ${available?'':'disabled'}>Start session →</button></div>
    ${available===0?'<p class="inline-notice">No questions match these filters. Change a filter or answer more questions first.</p>':''}
    <div class="sticky-note">For an MBE-style mock, select the Core MBE bank. MEE-notes questions are supplemental study drills based on the uploaded PDF, not past official MEE questions.</div></div>
    <div class="two-col"><div class="card"><h2>How it works</h2><p>Flag questions for later, use the question navigator, move between questions, and submit whenever you are ready. Your last answer to each question contributes to the dashboard.</p><div class="btn-row"><button class="btn small" data-action="go-flashcards">Try flashcards</button><button class="btn small" data-action="go-resources">Exam resources</button></div></div><div class="card"><h2>Session suggestions</h2><p><strong>25 questions:</strong> a manageable daily drill.</p><p><strong>100 questions:</strong> a half-MBE-length drill.</p><p><strong>200 questions:</strong> full-length multiple-choice practice with a six-hour timer by default.</p></div></div>`}
  function remaining(s){return s.paused ? s.left : Math.max(0,s.end-Date.now())}
  function start(){let list=shuffle(candidates()).slice(0,Math.min(Number(config.size)||25,candidates().length));if(!list.length)return;
    let minutes=Math.max(0,Math.min(999,Number(config.minutes)||0));let now=Date.now();
    state.session={ids:list.map(q=>q.id),i:0,answers:{},mode:config.mode,minutes,end:minutes?now+minutes*60000:0,left:minutes*60000,paused:false,finished:false,startTime:now};store();render()}
  function answerChoice(index){const s=state.session;if(!s||s.finished)return;const q=BY_ID[s.ids[s.i]];if(!q)return;if(s.mode==='practice'&&s.answers[q.id]!==undefined)return;s.answers[q.id]=index;
    if(s.mode==='practice'){const correct=index===q.answer;state.attempts[q.id]={correct,answer:index,at:Date.now()};addActivity()}
    store();render()}
  function finish(timedOut=false){const s=state.session;if(!s||s.finished)return;
    if(s.mode==='exam') for(const [id,index] of Object.entries(s.answers)){const q=BY_ID[id];if(q){state.attempts[id]={correct:index===q.answer,answer:index,at:Date.now()};addActivity()}}
    s.finished=true;s.timedOut=timedOut;store();render()}
  function sessionView(){const s=state.session;if(!s.ids?.length){state.session=null;store();return practiceSetup()};if(s.finished)return summary();const q=BY_ID[s.ids[s.i]];
    if(!q){state.session=null;store();return practiceSetup()}
    const selection=s.answers[q.id],answeredHere=selection!==undefined,showAnswers=s.mode==='practice'&&answeredHere;
    const completed=Object.keys(s.answers).length;
    const choices=q.options.map((opt,j)=>{let cls='choice';if(showAnswers&&j===q.answer)cls+=' correct';else if(showAnswers&&j===selection)cls+=' incorrect';else if(j===selection)cls+=' selected';return `<button class="${cls}" data-action="choose" data-index="${j}" ${showAnswers?'disabled':''}><span class="letter">${'ABCD'[j]}</span><span>${esc(opt)}</span></button>`}).join('');
    const dots=s.ids.map((id,j)=>`<button class="nav-dot ${s.answers[id]!==undefined?'done':''} ${s.i===j?'current':''} ${state.flags.includes(id)?'flagged':''}" data-action="jump" data-index="${j}" aria-label="Go to question ${j+1}">${j+1}</button>`).join('');
    return `<div class="session-wrap"><div class="session-top"><div class="btn-row"><span class="badge">${s.mode==='practice'?'STUDY MODE':'EXAM MODE'}</span><span class="muted micro">${completed}/${s.ids.length} answered</span></div><div class="session-controls">${s.minutes?`<span id="timerDisplay" class="timer">${minutesToClock(remaining(s))}</span><button class="btn small" data-action="pause">${s.paused?'Resume':'Pause'}</button>`:'<span class="badge">Untimed</span>'}<button class="btn small danger" data-action="finish">Submit session</button></div></div>
    <div class="progress"><span style="width:${percentage(completed,s.ids.length)}%"></span></div>
    <article class="card question-card"><div class="question-meta"><span class="badge">QUESTION ${s.i+1} / ${s.ids.length}</span><span class="badge">${esc(q.subject)}</span><span class="badge">${q.type==='application'?'Application':'Rule review'}</span>${sourceTag(q)}</div><h2>${esc(q.question)}</h2><div class="choice-list">${choices}</div>${showAnswers?`<div class="explanation"><strong>${selection===q.answer?'✓ Correct answer':'Review this rule'}</strong><p>${esc(q.explanation)}</p>${sourceLink(q)}</div>`:''}
    <div class="question-footer"><button class="btn ${state.flags.includes(q.id)?'active':''}" data-action="flag">${state.flags.includes(q.id)?'★ Flagged':'☆ Flag for later'}</button><div class="btn-row"><button class="btn" data-action="prev" ${s.i===0?'disabled':''}>← Previous</button><button class="btn primary" data-action="next">${s.i===s.ids.length-1?'Submit →':'Next →'}</button></div></div>
    </article><div class="card" style="margin-top:15px"><div class="panel-head"><h3 style="margin:0">Question navigator</h3><span class="muted micro">Filled = answered · Gold underline = flagged</span></div><div class="navigator">${dots}</div><p class="sticky-note">Keyboard: <span class="kbd">1</span>–<span class="kbd">4</span> select an answer, <span class="kbd">←</span> / <span class="kbd">→</span> to navigate. ${s.mode==='exam'?'Solutions appear after submission.':'Explanations appear after answering.'}</p></div></div>`;
  }
  function summary(){const s=state.session;const answeredIds=s.ids.filter(id=>s.answers[id]!==undefined),right=answeredIds.filter(id=>s.answers[id]===BY_ID[id].answer).length;
    const details=s.ids.map((id,i)=>{let q=BY_ID[id],a=s.answers[id],ok=a===q.answer;return `<div class="review-item"><span class="badge ${a===undefined?'warn':ok?'good':'bad'}">${a===undefined?'UNANSWERED':ok?'CORRECT':'REVIEW'}</span><strong>${i+1}. ${esc(q.question)}</strong><p>Your answer: ${a===undefined?'Not answered':esc(q.options[a])}</p><p>Correct answer: ${esc(q.options[q.answer])}</p><p>${esc(q.explanation)}</p>${sourceLink(q)}</div>`}).join('');
    return `<div class="session-wrap"><div class="card" style="text-align:center;padding:36px"><span class="eyebrow">SESSION COMPLETE</span><div class="result-score">${percentage(right,s.ids.length)}% <span>score</span></div><h2>${right} of ${s.ids.length} correct</h2><p>${answeredIds.length} answered · ${s.ids.length-answeredIds.length} unanswered${s.timedOut?' · Timer ended':''}</p><div class="btn-row" style="justify-content:center;margin-top:19px"><button class="btn primary" data-action="new-session">New session</button><button class="btn" data-action="review-missed">Practice missed questions</button></div></div><div class="card" style="margin-top:17px"><div class="panel-head"><h2>Answer review</h2><span class="badge">${s.ids.length} items</span></div>${details}</div></div>`;
  }
  function flashPool(){return BANK.filter(q=>q.type==='application'&&(flash.source==='all'||(flash.source==='core'?q.source!=='mee':q.source==='mee'))&&(flash.subject==='All subjects'||q.subject===flash.subject))}
  function flashcards(){const cards=flashPool();if(!cards.length)return '<div class="empty">No flashcards found.</div>';flash.index=Math.min(flash.index,cards.length-1);const q=cards[flash.index];
    return `<div class="card"><div class="panel-head"><h2>Flashcards</h2><span class="badge">${cards.length} concept cards</span></div><div class="form-grid">${sourceOptions('flashSource',flash.source)}<div class="field"><label for="flashSubject">Choose subject</label><select id="flashSubject">${subjectOptions(flash.subject,flash.source)}</select></div></div><p class="sticky-note">Flip a card to reveal a rule or explanation. Includes notes-based cards when you select MEE rule notes or Both banks.</p></div>
    <button class="flashcard" data-action="flip" aria-label="Flip flashcard"><div class="overline">${esc(q.subject)} · ${flash.index+1} / ${cards.length}</div>${flash.back?`<h2 class="flash-back">${esc(q.options[q.answer])}</h2><p>${esc(q.explanation)}</p>`:`<h2>${esc(q.question)}</h2>`}<div class="flip-prompt">${flash.back?'Tap to see scenario ↺':'Tap to reveal the rule ↻'}</div></button>${q.source==='mee'?`<div class="flash-source">${sourceLink(q)}</div>`:''}<div class="flash-navigation"><button class="btn" data-action="flash-prev">← Previous</button><span class="muted micro">${flash.index+1} of ${cards.length}</span><button class="btn primary" data-action="flash-next">Next →</button><button class="btn" data-action="flash-shuffle">↝ Shuffle</button></div>`}
  const MEE_PROMPT_TOPICS = {"mee-contracts":"Contracts","mee-torts":"Torts","mee-civpro":"Civil Procedure","mee-evidence":"Evidence","mee-crim":"Criminal Law & Procedure","mee-property":"Real Property","mee-conlaw":"Constitutional Law","mee-business":"Corporations","mpt-client":"Contracts","mpt-persuasive":"Constitutional Law"};
  function currentPrompt(){return PROMPTS.find(p=>p.id===writingId)||PROMPTS[0]}
  function writing(){const p=currentPrompt();const draft=state.writing[p.id]||'';let words=(draft.trim().match(/\S+/g)||[]).length;
    const items=PROMPTS.map(item=>`<button class="prompt-btn ${item.id===p.id?'active':''}" data-action="writing-prompt" data-id="${item.id}">${esc(item.name)}<span>${esc(item.type)} · ${item.minutes} min suggested</span></button>`).join('');
    return `<div class="writing-layout"><div class="card"><h2>Writing prompts</h2><p class="micro">Original practice scenarios for outlining and drafting.</p><div class="prompt-list">${items}</div></div><div><div class="card"><div class="panel-head"><div><span class="overline">${esc(p.type)}</span><h2 style="margin:5px 0 0">${esc(p.name)}</h2></div><span class="badge">${p.minutes} min</span></div><p class="writing-body">${esc(p.task)}</p><div class="callout"><strong>Your assignment</strong><p>${esc(p.instruction)}</p></div><div class="mee-writing-link"><span>Need a rule refresher?</span><button class="btn small" data-action="mee-open-subject" data-subject="${esc(MEE_PROMPT_TOPICS[p.id]||'Contracts')}">Review ${esc(MEE_PROMPT_TOPICS[p.id]||'Contracts')} notes ↗</button></div><div class="writing-tools"><div class="btn-row"><button class="btn small" data-action="writing-timer">${writingTimer.paused?'Start timer':'Pause timer'}</button><button class="btn small" data-action="writing-reset-timer">Reset timer</button><span class="timer" id="writingClock">${minutesToClock(writingTimer.end && writingTimer.left===0 ? 0 : (writingTimer.left||p.minutes*60000))}</span></div><span class="muted micro"><strong id="wordCount">${words}</strong> words · Saved automatically</span></div><div class="field"><label for="writingDraft">Your answer</label><textarea class="writing-editor" id="writingDraft" placeholder="Start with the issue, identify the controlling rule, apply it to the facts, and reach a clear conclusion...">${esc(draft)}</textarea></div><div class="btn-row" style="justify-content:space-between;margin-top:14px"><button class="btn" data-action="writing-checks">${writingOpenChecklist?'Hide':'Show'} self-review checklist</button><button class="btn primary" data-action="writing-download">Save answer as .txt ↓</button></div>${writingOpenChecklist?`<div class="callout" style="margin-top:14px"><strong>Self-review checklist</strong><ul>${p.checks.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><p>These are issue prompts, not model answers or an official grading rubric.</p></div>`:''}</div><div class="inline-notice">MPT exercises are abbreviated skills drills. Official MPT tasks include a file and library; use NCBE sample materials for full-length practice.</div></div></div>`;
  }
  function planner(){const p=state.planner,done=p.tasks.filter(t=>t.done).length,doneToday=state.days[today()]||0;
    const countdown = examCountdown();
    const daysToExam = countdown.remaining>0?`${countdown.remaining} ${countdown.remaining===1?'day':'days'} until your target exam date`:countdown.remaining===0?'Your exam begins today!':countdown.remaining===-1&&(!p.examDate||p.examDate===DEFAULT_EXAM_DATE)?'Day 2 of the bar exam':'Target date has passed — update it below.';
    return `<div class="two-col"><section class="card"><div class="panel-head"><h2>Your study plan</h2><span class="badge">${done}/${p.tasks.length} tasks done</span></div><div class="form-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="field"><label for="examDate">Target exam date</label><input type="date" id="examDate" value="${esc(p.examDate || DEFAULT_EXAM_DATE)}"></div><div class="field"><label for="dailyGoal">Daily question goal</label><input type="number" min="1" max="${BANK.length}" id="dailyGoal" value="${Number(p.dailyGoal)||25}"></div></div><p class="sticky-note study-date" id="dateCountdown">${daysToExam}</p><hr class="separator"><h3>Study checklist</h3>${p.tasks.length?p.tasks.map(t=>`<div class="planner-row ${t.done?'completed':''}"><label><input type="checkbox" data-task="${esc(t.id)}" ${t.done?'checked':''}><span>${esc(t.title)}</span></label><button class="btn small ghost" data-action="task-remove" data-id="${esc(t.id)}" aria-label="Remove task">✕</button></div>`).join(''):'<div class="empty">No tasks yet. Add one below.</div>'}<div class="btn-row" style="margin-top:16px"><input class="text-input" id="newTask" maxlength="120" placeholder="Add your own study task" style="flex:1;min-width:180px"><button class="btn primary" data-action="task-add">Add</button></div></section><div><div class="card" style="margin-bottom:17px"><h2>Today's progress</h2><div class="result-score" style="font-size:34px">${doneToday}<span> / ${Number(p.dailyGoal)||25} questions</span></div><div class="progress" style="margin:17px 0 0"><span style="width:${Math.min(100,percentage(doneToday,Number(p.dailyGoal)||25))}%"></span></div><p class="sticky-note">Counts answered questions during practice and on exam submission. Data stays in this browser.</p></div><div class="card"><h2>Study rhythm</h2><p>Mix multiple-choice practice with active recall, timed written outlines, and deliberate review of incorrect answers.</p><button class="btn small" data-action="go-practice">Start your next block →</button><hr class="separator"><p class="micro">New York's legacy UBE is scheduled through February 2028; always verify the exact requirements for your intended administration.</p></div></div></div>`;
  }

  // The MEE library keeps the uploaded document's own wording instead of
  // automatically generating or correcting legal rules.
  function filteredMeePages(){
    const search=meeView.search.trim().toLocaleLowerCase();
    return MEE_NOTES.filter(p =>
      (meeView.subject==='All subjects'||p.subject===meeView.subject) &&
      (!meeView.starredOnly||state.mee.starred.includes(p.page)) &&
      (!meeView.unreviewedOnly||!state.mee.reviewed.includes(p.page)) &&
      (!search||(p.text+' '+p.subject+' '+p.title).toLocaleLowerCase().includes(search))
    );
  }
  function meeSnippet(p){
    const raw=p.text.replace(/\s+/g,' ').trim();
    const q=meeView.search.trim().toLocaleLowerCase();
    const pos=q?raw.toLocaleLowerCase().indexOf(q):-1;
    if(pos<0) return raw.slice(0,105)+(raw.length>105?'…':'');
    const start=Math.max(0,pos-40),end=Math.min(raw.length,pos+q.length+70);
    return (start?'…':'')+raw.slice(start,end)+(end<raw.length?'…':'');
  }
  function highlightMeeText(text){
    const q=meeView.search.trim();
    if(!q) return esc(text);
    const lower=text.toLocaleLowerCase(),needle=q.toLocaleLowerCase();
    let i=0,idx,html='';
    while((idx=lower.indexOf(needle,i))!==-1){
      html+=esc(text.slice(i,idx))+'<mark>'+esc(text.slice(idx,idx+q.length))+'</mark>';
      i=idx+q.length;
    }
    return html+esc(text.slice(i));
  }
  function meeListView(pages){
    return pages.length?pages.map(p=>`<button class="mee-list-row ${meeView.page===p.page?'selected':''}" data-action="mee-page" data-page-number="${p.page}" aria-current="${meeView.page===p.page?'true':'false'}"><span class="mee-page-number">${p.page}</span><span class="mee-list-text"><strong>${esc(p.title==='Study notes'?p.subject:p.title)}</strong><small>${esc(meeSnippet(p))}</small></span><span class="mee-row-marker">${state.mee.starred.includes(p.page)?'★':state.mee.reviewed.includes(p.page)?'✓':''}</span></button>`).join(''):'<div class="empty">No matching pages. Try another subject or search term.</div>';
  }
  function meeReaderView(pages){
    if(!pages.length) return '<div class="empty">No pages match the current filters.</div>';
    if(!pages.some(p=>p.page===meeView.page)) meeView.page=pages[0].page;
    const p=MEE_PAGES_BY_NO[meeView.page],i=pages.findIndex(x=>x.page===meeView.page);
    const star=state.mee.starred.includes(p.page),done=state.mee.reviewed.includes(p.page);
    return `<div class="mee-reader-top"><div><div class="overline">${esc(p.subject)} · SOURCE PAGE ${p.page} OF 132</div><h2>${esc(p.title==='Study notes'?'Rule statements':p.title)}</h2></div><span class="badge">${i+1} / ${pages.length} shown</span></div>
      <div class="mee-reader-actions"><button class="btn small ${star?'active':''}" data-action="mee-star" aria-pressed="${star}">${star?'★ Saved':'☆ Save'}</button><button class="btn small ${done?'active':''}" data-action="mee-reviewed" aria-pressed="${done}">${done?'✓ Reviewed':'Mark reviewed'}</button><a class="btn small" href="MEE_Rule_Statements_Source.pdf#page=${p.page}" target="_blank" rel="noopener">Open original PDF ↗</a></div>
      <div class="mee-transcript" tabindex="0" role="region" aria-label="Notes from PDF page ${p.page}">${highlightMeeText(p.text)}</div>
      <div class="mee-reader-footer"><button class="btn" data-action="mee-prev" ${i===0?'disabled':''}>← Previous</button><span class="muted micro">Source page ${p.page}</span><button class="btn primary" data-action="mee-next" ${i>=pages.length-1?'disabled':''}>Next →</button></div>`;
  }
  function refreshMeeView(){
    const pages=filteredMeePages();
    if(!pages.some(p=>p.page===meeView.page) && pages.length) meeView.page=pages[0].page;
    const list=$('#meeList'),reader=$('#meeReader'),summary=$('#meeResults');
    if(list) list.innerHTML=meeListView(pages);
    if(reader) reader.innerHTML=meeReaderView(pages);
    if(summary) summary.textContent=pages.length+' matching pages';
    const progress=$('#meeProgress');
    if(progress) progress.textContent=state.mee.reviewed.length+' reviewed · '+state.mee.starred.length+' saved';
    // Keep the active page visible in the index after changing pages, without moving focus.
    list?.querySelector('.mee-list-row.selected')?.scrollIntoView({block:'nearest'});
  }
  function meeLibrary(){
    const pages=filteredMeePages();
    if(pages.length&&!pages.some(p=>p.page===meeView.page)) meeView.page=pages[0].page;
    const opts=['All subjects',...MEE_SUBJECTS].map(s=>`<option value="${esc(s)}" ${s===meeView.subject?'selected':''}>${esc(s)}</option>`).join('');
    return `<section class="card mee-intro"><div class="panel-head"><div><div class="overline">YOUR UPLOADED STUDY NOTES</div><h2>MEE Rule Statements</h2></div><div class="btn-row"><button class="btn small primary" data-action="practice-mee">Practice ${NOTES_BANK.length} questions →</button><a class="btn small" href="MEE_Rule_Statements_Source.pdf" target="_blank" rel="noopener">View full PDF ↗</a></div></div><p>Read the complete notes by subject, find a rule, save important pages, and mark pages reviewed. Original wording is preserved, including shorthand and any source typos.</p><div class="mee-overview"><div><strong>${MEE_NOTES.length}</strong><span>Pages of notes</span></div><div><strong>${MEE_SUBJECTS.length}</strong><span>Subjects</span></div><div><strong id="meeProgress">${state.mee.reviewed.length} reviewed · ${state.mee.starred.length} saved</strong><span>Saved in this browser</span></div></div></section>
      <section class="card mee-filter"><div class="mee-filter-fields"><div class="field"><label for="meeSubject">Subject</label><select id="meeSubject">${opts}</select></div><div class="field"><label for="meeSearch">Search the notes</label><input type="search" id="meeSearch" placeholder="e.g. consideration, easement, hearsay" value="${esc(meeView.search)}" autocomplete="off"></div></div><div class="mee-checks"><label><input id="meeOnlyStarred" type="checkbox" ${meeView.starredOnly?'checked':''}> Saved pages only</label><label><input id="meeOnlyUnreviewed" type="checkbox" ${meeView.unreviewedOnly?'checked':''}> Not reviewed yet</label></div></section>
      <section class="mee-layout"><aside class="card mee-index"><div class="panel-head"><h3>Page index</h3><span class="micro muted" id="meeResults">${pages.length} matching pages</span></div><div class="mee-list" id="meeList">${meeListView(pages)}</div></aside><article class="card mee-reader" id="meeReader">${meeReaderView(pages)}</article></section>`;
  }
  function openMeeSubject(subject){
    meeView.subject=MEE_SUBJECTS.includes(subject)?subject:'All subjects';
    meeView.search='';meeView.starredOnly=false;meeView.unreviewedOnly=false;
    meeView.page=filteredMeePages()[0]?.page||MEE_NOTES[0]?.page||1;
    navigate('mee');
  }

  function resources(){const items=[
    ['NCBE · MBE exam & sample questions','Exam format, subject matter and official sample materials','https://www.ncbex.org/exams/mbe/preparing-mbe'],
    ['NCBE · UBE exam structure','About the MBE, MEE and MPT components','https://www.ncbex.org/exams/ube/about-ube'],
    ['NCBE · MPT','Official format and performance-test guidance','https://www.ncbex.org/exams/mpt/about-mpt'],
    ['NCBE · New York jurisdiction','New York-specific status, deadlines and NextGen transition','https://www.ncbex.org/jurisdictions/NY'],
    ['New York Board of Law Examiners','State-specific notices, application procedures, NYLC and NYLE','https://www.nybarexam.org/']];
    return `<div class="two-col"><div class="card"><h2>Official preparation resources</h2><p>Use official sources to confirm current rules, exam dates and the precise subject outline.</p>${items.map(([name,desc,url])=>`<a class="resource-link" href="${url}" target="_blank" rel="noopener noreferrer"><div><strong>${esc(name)}</strong><p>${esc(desc)}</p></div><span>↗</span></a>`).join('')}</div><div><div class="card" style="margin-bottom:17px"><h2>New York exam snapshot</h2><div class="action-tile"><strong>Legacy UBE through February 2028</strong><p>MBE: 200 multiple-choice questions (175 scored, 25 unscored), alongside MEE and MPT components.</p></div><div class="action-tile"><strong>NextGen transition</strong><p>New York has announced July 2028 as its first NextGen Bar Exam administration.</p></div><p class="micro muted">Policies can change. Consult NCBE and the NY Board of Law Examiners before relying on any date or requirement.</p></div></div></div>`;
  }
  function updateClock(){const s=state.session;if(s&&!s.finished&&s.minutes){const el=$('#timerDisplay');if(el){el.textContent=minutesToClock(remaining(s));el.classList.toggle('alert',remaining(s)<300000)}if(remaining(s)<=0){finish(true);return}}
    if(page==='dashboard'){const c=examCountdown();const value=$('#countdownValue'),label=$('#countdownLabel'),date=$('#countdownDate');if(value&&value.textContent!==c.value)value.textContent=c.value;if(label&&label.textContent!==c.label)label.textContent=c.label;if(date&&date.textContent!==c.dateLabel)date.textContent=c.dateLabel}
    if(page==='writing'){const p=currentPrompt();const clock=$('#writingClock');if(clock)clock.textContent=minutesToClock(writingTimer.paused?(writingTimer.end && writingTimer.left===0 ? 0 : (writingTimer.left||p.minutes*60000)):Math.max(0,writingTimer.end-Date.now()));if(!writingTimer.paused&&Date.now()>=writingTimer.end){writingTimer.paused=true;writingTimer.left=0;if(clock)clock.textContent='0:00'}}
  }
  $('#mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)navigate(b.dataset.page)});
  $('#themeToggle').addEventListener('click',()=>setTheme(state.theme==='dark'?'light':'dark'));
  $('#content').addEventListener('change',e=>{const id=e.target.id;
    if(id==='sourceSelect'){config.source=e.target.value;config.subject='All subjects'}
    else if(id==='subjectSelect')config.subject=e.target.value;
    else if(id==='statusSelect')config.status=e.target.value;
    else if(id==='sizeSelect'){config.size=Number(e.target.value);config.minutes=({10:18,25:45,50:90,100:180,200:360})[config.size]||45}
    else if(id==='modeSelect')config.mode=e.target.value;
    else if(id==='minutesSelect')config.minutes=Math.max(0,Number(e.target.value)||0);
    else if(id==='flashSource'){flash.source=e.target.value;flash.subject='All subjects';flash.index=0;flash.back=false}
    else if(id==='flashSubject'){flash.subject=e.target.value;flash.index=0;flash.back=false}
    else if(id==='meeSubject'){meeView.subject=e.target.value;meeView.page=filteredMeePages()[0]?.page||meeView.page}
    else if(id==='meeOnlyStarred'){meeView.starredOnly=e.target.checked}
    else if(id==='meeOnlyUnreviewed'){meeView.unreviewedOnly=e.target.checked}
    else if(id==='examDate'){state.planner.examDate=e.target.value;store()}
    else if(id==='dailyGoal'){state.planner.dailyGoal=Math.max(1,Math.min(BANK.length,Number(e.target.value)||25));store()}
    else if(e.target.dataset.task){const task=state.planner.tasks.find(t=>t.id===e.target.dataset.task);if(task){task.done=e.target.checked;store()}}
    if(['sourceSelect','subjectSelect','statusSelect','sizeSelect','modeSelect','flashSource','flashSubject','meeSubject','meeOnlyStarred','meeOnlyUnreviewed','examDate','dailyGoal'].includes(id)||e.target.dataset.task)render();
  });
  $('#content').addEventListener('input',e=>{if(e.target.id==='meeSearch'){meeView.search=e.target.value;refreshMeeView();return}if(e.target.id==='writingDraft'){state.writing[writingId]=e.target.value;store();const words=e.target.value.trim().match(/\S+/g)||[];const counter=$('#wordCount');if(counter)counter.textContent=words.length}});
  $('#content').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='newTask'){e.preventDefault();const b=$('[data-action="task-add"]');if(b)b.click()}});
  $('#content').addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
    if(a.startsWith('go-')){navigate(({ 'go-practice':'practice','go-planner':'planner','go-writing':'writing','go-flashcards':'flashcards','go-mee':'mee','go-resources':'resources'})[a]);return}
    if(a==='mee-open-subject'){openMeeSubject(b.dataset.subject);return}
    if(a==='mee-page'){meeView.page=Number(b.dataset.pageNumber);refreshMeeView();return}
    if(a==='mee-prev'||a==='mee-next'){const ps=filteredMeePages(),i=ps.findIndex(p=>p.page===meeView.page);if(i<0)return;meeView.page=ps[Math.max(0,Math.min(ps.length-1,i+(a==='mee-next'?1:-1)))].page;refreshMeeView();return}
    if(a==='mee-star'||a==='mee-reviewed'){const target=a==='mee-star'?state.mee.starred:state.mee.reviewed;const index=target.indexOf(meeView.page);if(index===-1)target.push(meeView.page);else target.splice(index,1);store();refreshMeeView();return}
    if(a==='practice-mee'){config.source='mee';config.subject='All subjects';config.status='All questions';state.session=null;store();navigate('practice');return}
    if(a==='review-missed'){config.source='all';config.subject='All subjects';config.status='Missed';state.session=null;store();navigate('practice');return}
    if(a==='start'){start();return}
    if(a==='new-session'){state.session=null;store();render();return}
    if(a==='choose'){answerChoice(Number(b.dataset.index));return}
    if(a==='prev'||a==='next'){const s=state.session;if(!s)return;if(a==='next'&&s.i===s.ids.length-1){finish();return}s.i=Math.max(0,Math.min(s.ids.length-1,s.i+(a==='next'?1:-1)));store();render();return}
    if(a==='jump'){state.session.i=Number(b.dataset.index);store();render();return}
    if(a==='flag'){let id=state.session.ids[state.session.i],i=state.flags.indexOf(id);if(i===-1)state.flags.push(id);else state.flags.splice(i,1);store();render();return}
    if(a==='pause'){let s=state.session;if(s.paused){s.end=Date.now()+s.left;s.paused=false}else{s.left=remaining(s);s.paused=true}store();render();return}
    if(a==='finish'){finish();return}
    if(a==='flip'){flash.back=!flash.back;render();return}
    if(a==='flash-prev'||a==='flash-next'){let len=flashPool().length;flash.index=(flash.index+(a==='flash-next'?1:-1)+len)%len;flash.back=false;render();return}
    if(a==='flash-shuffle'){flash.index=Math.floor(Math.random()*flashPool().length);flash.back=false;render();return}
    if(a==='writing-prompt'){writingId=b.dataset.id;writingOpenChecklist=false;writingTimer={end:0,left:0,paused:true};render();return}
    if(a==='writing-checks'){writingOpenChecklist=!writingOpenChecklist;render();return}
    if(a==='writing-timer'){let p=currentPrompt();if(writingTimer.paused){writingTimer.left=writingTimer.left||p.minutes*60000;writingTimer.end=Date.now()+writingTimer.left;writingTimer.paused=false}else{writingTimer.left=Math.max(0,writingTimer.end-Date.now());writingTimer.paused=true}render();return}
    if(a==='writing-reset-timer'){writingTimer={end:0,left:currentPrompt().minutes*60000,paused:true};render();return}
    if(a==='writing-download'){const p=currentPrompt();const text=`Bar Study Studio — ${p.name}\n\nPROMPT\n${p.task}\n\nASSIGNMENT\n${p.instruction}\n\nMY ANSWER\n${state.writing[p.id]||''}\n`;const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`bar-study-${p.id}.txt`;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return}
    if(a==='task-add'){let input=$('#newTask'),title=input?.value.trim();if(title){state.planner.tasks.push({id:'task-'+Date.now().toString(36),title:title.slice(0,120),done:false});store();render()}return}
    if(a==='task-remove'){state.planner.tasks=state.planner.tasks.filter(t=>t.id!==b.dataset.id);store();render();return}
  });
  document.addEventListener('keydown',e=>{if(page!=='practice'||!state.session||state.session.finished)return;if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(/^[1-4]$/.test(e.key)){e.preventDefault();answerChoice(Number(e.key)-1)}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();let s=state.session;s.i=Math.max(0,Math.min(s.ids.length-1,s.i+(e.key==='ArrowRight'?1:-1)));store();render()}});
  setTheme(state.theme);
  if(!BANK.length)$('#content').innerHTML='<div class="empty">Question bank missing. Make sure questions.js is beside index.html.</div>';else render();
  setInterval(updateClock,1000);
})();
