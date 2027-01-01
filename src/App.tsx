import { useState } from 'react'
import { BookOpen, GraduationCap, House, ClipboardCheck, Trophy, UserRound, Languages, Search, Bell, ChevronLeft, ChevronDown, Play, Sparkles, Flame, Clock3, Target, Headphones, MessageCircle, X, ArrowUpLeft, Globe2, Star, Menu } from 'lucide-react'

const languages = [
  { name:'اليابانية', native:'日本語', flag:'🇯🇵', code:'JP', level:'مبتدئ', tone:'pink', desc:'ابدأ من الهيراغانا والكاتاكانا' },
  { name:'الكورية', native:'한국어', flag:'🇰🇷', code:'KR', level:'مبتدئ', tone:'blue', desc:'تعلّم الهانغل وتحدث بثقة' },
  { name:'الصينية', native:'中文', flag:'🇨🇳', code:'CN', level:'مبتدئ', tone:'gold', desc:'اكتشف النغمات والرموز الصينية' },
  { name:'الفرنسية', native:'Français', flag:'🇫🇷', code:'FR', level:'A1 – C2', tone:'violet', desc:'لغة الثقافة والحياة اليومية' },
  { name:'الإسبانية', native:'Español', flag:'🇪🇸', code:'ES', level:'A1 – C2', tone:'orange', desc:'تواصل مع العالم بالإسبانية' },
  { name:'الإنجليزية', native:'English', flag:'🇬🇧', code:'EN', level:'A1 – C2', tone:'cyan', desc:'لغة تفتح لك أبواباً كثيرة' },
  { name:'الإيطالية', native:'Italiano', flag:'🇮🇹', code:'IT', level:'A1 – C2', tone:'green', desc:'تعلّم لغة الفن والجمال' },
  { name:'الروسية', native:'Русский', flag:'🇷🇺', code:'RU', level:'A1 – C2', tone:'blue', desc:'خطواتك الأولى نحو الروسية' },
]
const nav = [
  { label:'الرئيسية', icon:House }, { label:'مسارات التعلم', icon:GraduationCap },
  { label:'الاختبارات', icon:ClipboardCheck }, { label:'المفردات', icon:BookOpen },
  { label:'المحادثة الذكية', icon:MessageCircle }, { label:'إنجازاتي', icon:Trophy },
]
function App() {
  const [active, setActive] = useState('الرئيسية')
  const [selected, setSelected] = useState('اليابانية')
  const [modal, setModal] = useState<'start'|'lesson'|null>(null)
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const shown = languages.filter(l => l.name.includes(query) || l.native.toLowerCase().includes(query.toLowerCase()))
  const current = languages.find(l => l.name === selected)!
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><BookOpen size={23}/><Sparkles size={12}/></div><div><b>For My Wife</b><small>LEARN • GROW • EXPLORE</small></div></div>
      <div className="side-label">القائمة الرئيسية</div>
      <nav>{nav.map(item => <button key={item.label} onClick={()=>{setActive(item.label);setMenuOpen(false)}} className={active===item.label?'nav-item active':'nav-item'}><item.icon size={19}/><span>{item.label}</span>{active===item.label&&<i/>}</button>)}</nav>
      <div className="side-quote"><div className="quote-spark">✦</div><p>كل لغة جديدة،<br/>نافذة جديدة على العالم.</p><span>ابدأ بخطوة صغيرة اليوم</span><div className="quote-heart">♡</div></div>
      <div className="side-footer"><span className="online-dot"/> رحلتك تبدأ من هنا</div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu icon-button" onClick={()=>setMenuOpen(!menuOpen)}><Menu/></button>
        <div className="crumb"><span>مساحة التعلّم</span><ChevronLeft size={14}/><b>{active}</b></div>
        <div className="top-actions">
          <label className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث عن لغة أو درس..." /></label>
          <button className="icon-button notification" aria-label="الإشعارات"><Bell size={19}/><i/></button>
          <button className="profile-chip"><div className="avatar">م</div><span>ملفي الشخصي</span><ChevronDown size={15}/></button>
        </div>
      </header>
      <div className="content">
        <section className="hero">
          <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14}/> مساحتك الخاصة للتعلّم والنمو</div>
            <h1>لغة جديدة،<br/><em>عالم جديد.</em></h1>
            <p>رحلة تعلّم ممتعة صُمّمت لتكون كل خطوة فيها<br className="desktop"/> أقرب إلى حلمك.</p>
            <button className="primary-btn" onClick={()=>setModal('start')}>ابدأ رحلتك الآن <ArrowUpLeft size={18}/></button>
            <div className="hero-note"><span className="note-line"/> ثمانية عوالم بانتظارك</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="moon"/><div className="arch arch-back"/><div className="arch arch-front"/>
            <div className="book-glow"><BookOpen size={94} strokeWidth={1}/></div>
            <div className="floating-word word-one">こんにちは</div><div className="floating-word word-two">Bonjour</div><div className="floating-star">✧</div>
            <div className="hero-plant">✿</div>
          </div>
          <div className="hero-bottom"><span>01 / 08</span><div><i/><i/><i/><i/></div><span>اكتشف لغة تحبها</span></div>
        </section>

        <section className="section language-section">
          <div className="section-heading"><div><span className="section-kicker">اختر وجهتك</span><h2>أي لغة نكتشف اليوم؟</h2></div><button className="text-link" onClick={()=>setActive('مسارات التعلم')}>عرض كل المسارات <ChevronLeft size={16}/></button></div>
          <div className="language-grid">{shown.map((l,i)=><button key={l.code} className={`language-card ${l.tone} ${selected===l.name?'chosen':''}`} onClick={()=>{setSelected(l.name);setModal('start')}}>
            <div className="lang-card-top"><span className="flag">{l.flag}</span><span className="lang-code">{l.code}</span></div>
            <div className="lang-native">{l.native}</div><h3>{l.name}</h3><p>{l.desc}</p>
            <div className="lang-card-bottom"><span>{l.level}</span><span className="circle-arrow"><ChevronLeft size={16}/></span></div>
          </button>)}</div>
          {shown.length===0&&<div className="empty-search">لم نعثر على لغة بهذا الاسم. جرّب البحث مرة أخرى.</div>}
        </section>

        <section className="dashboard-grid">
          <article className="panel level-panel">
            <div className="panel-heading"><div><span className="section-kicker">ملخص رحلتك</span><h3>مستواك الحالي</h3></div><span className="panel-icon"><Target size={19}/></span></div>
            <div className="level-row"><div><strong>A1</strong><span>مبتدئ</span></div><div className="level-ring"><span>01</span></div></div>
            <div className="progress-meta"><span>بداية رائعة، واصل التقدم</span><b>12%</b></div><div className="progress-track"><i style={{width:'12%'}}/></div>
            <div className="stats-row"><div><Flame/><b>1</b><span>يوم متتالٍ</span></div><div><Clock3/><b>0.5</b><span>ساعة تعلّم</span></div><div><Trophy/><b>2</b><span>إنجازات</span></div></div>
          </article>
          <article className="panel daily-panel">
            <div className="panel-heading"><div><span className="section-kicker">خطوة اليوم</span><h3>درس مقترح لك</h3></div><span className="panel-icon amber"><Sparkles size={19}/></span></div>
            <div className="lesson-card"><div className="lesson-symbol">あ</div><div className="lesson-info"><span className="lesson-tag">اليابانية · أساسيات</span><h3>تعرّف على التحيات</h3><p>تعلّم أولى عبارات الترحيب والتعارف.</p><div className="lesson-meta"><span><Clock3 size={13}/> 8 دقائق</span><span><BookOpen size={13}/> درس 01</span></div></div></div>
            <button className="lesson-button" onClick={()=>setModal('lesson')}>ابدأ الدرس <Play size={15} fill="currentColor"/></button>
          </article>
          <article className="panel focus-panel">
            <div className="panel-heading"><div><span className="section-kicker">هدفك القادم</span><h3>خطوة صغيرة كل يوم</h3></div><span className="panel-icon violet"><Star size={19}/></span></div>
            <div className="focus-visual"><div className="focus-circle"><span>١</span><small>من ٧ أيام</small></div><div><b>اصنع عادة التعلّم</b><p>خصص 10 دقائق يومياً للغة التي تحبها.</p></div></div>
            <div className="focus-foot"><span className="online-dot"/> لا تحتاج إلى الكمال، فقط الاستمرار.</div>
          </article>
        </section>
        <footer><div className="footer-brand"><span>✦</span> For My Wife</div><p>كل كلمة تتعلمها، تقرّبك من عالم جديد.</p><span className="copyright">صُنع بحبّ · 2027</span></footer>
      </div>
    </main>
    {modal&&<div className="modal-backdrop" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setModal(null)}><X size={19}/></button><div className="modal-icon">{modal==='lesson'?<Headphones/>:<Globe2/>}</div><span className="section-kicker">{modal==='lesson'?'درس اليوم':'رحلتك الجديدة'}</span><h2>{modal==='lesson'?'تعرّف على التحيات':'لنبدأ مع '+current.name}</h2><p>{modal==='lesson'?'في هذا الدرس ستتعرّف على عبارات الترحيب الأساسية باللغة اليابانية، مع أمثلة وتمارين قصيرة.':'قبل أن نبدأ، سنساعدك على اختيار نقطة البداية المناسبة. يمكنك إجراء اختبار تحديد مستوى قصير أو البدء من الأساسيات.'}</p><div className="modal-options"><button onClick={()=>setModal(null)}><GraduationCap size={18}/><span><b>{modal==='lesson'?'متابعة الدرس':'اختبار تحديد المستوى'}</b><small>{modal==='lesson'?'افتح محتوى الدرس التمهيدي':'اعرف مستواك قبل اختيار المسار'}</small></span><ChevronLeft size={17}/></button><button onClick={()=>setModal(null)}><BookOpen size={18}/><span><b>البدء من الصفر</b><small>ابدأ بالتدرج خطوة بخطوة</small></span><ChevronLeft size={17}/></button></div><div className="modal-hint">سيتم حفظ تقدمك عند تفعيل حسابك الشخصي.</div></div></div>}
  </div>
}
export default App