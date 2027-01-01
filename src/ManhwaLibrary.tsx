import { useEffect, useState } from 'react'
import { Search, BookOpen, Languages, ExternalLink, LoaderCircle, ChevronLeft, RefreshCw } from 'lucide-react'

type Manga = { id:string; attributes:{ title:Record<string,string>; description?:Record<string,string>; originalLanguage:string; status:string; year?:number }; relationships?:Array<{type:string; attributes?:{fileName?:string}}> }
type Chapter = { id:string; attributes:{ chapter?:string|null; title?:string|null; translatedLanguage:string; pages:number; publishAt:string }; relationships?:Array<{type:string; attributes?:{name?:string}}> }
const languages:Record<string,{name:string;code:string}> = {
 JP:{name:'اليابانية',code:'ja'}, KR:{name:'الكورية',code:'ko'}, CN:{name:'الصينية',code:'zh'}, FR:{name:'الفرنسية',code:'fr'}, ES:{name:'الإسبانية',code:'es'}, EN:{name:'الإنجليزية',code:'en'}, IT:{name:'الإيطالية',code:'it'}, RU:{name:'الروسية',code:'ru'}
}
const titleOf=(m:Manga)=>m.attributes.title.ar||m.attributes.title.en||Object.values(m.attributes.title)[0]||'عمل بلا عنوان'
const coverOf=(m:Manga)=>{const c=m.relationships?.find(r=>r.type==='cover_art')?.attributes?.fileName;return c?'/api/mangadex-image?url='+encodeURIComponent('https://uploads.mangadex.org/covers/'+m.id+'/'+c+'.256.jpg'):''}
export default function ManhwaLibrary({targetLanguage}:{targetLanguage:string}){
 const [query,setQuery]=useState('')
 const [origin,setOrigin]=useState('all')
 const [items,setItems]=useState<Manga[]>([])
 const [selected,setSelected]=useState<Manga|null>(null)
 const [chapters,setChapters]=useState<Chapter[]>([])
 const [loading,setLoading]=useState(false)
 const [error,setError]=useState('')
 const [chapterLoading,setChapterLoading]=useState(false)
 const lang=languages[targetLanguage]||languages.JP
 const search=async()=>{
  setLoading(true);setError('');setSelected(null);setChapters([])
  try{
   const p=new URLSearchParams({limit:'24',offset:'0','includes[]':'cover_art','order[followedCount]':'desc','contentRating[]':'safe'})
   if(query.trim())p.set('title',query.trim())
   if(origin==='all'){p.append('originalLanguage[]','ko');p.append('originalLanguage[]','zh')}
   else p.append('originalLanguage[]',origin)
   const r=await fetch('/api/mangadex/manga?'+p.toString())
   if(!r.ok)throw new Error('تعذر الاتصال بمصدر MangaDex حالياً.')
   const data=await r.json();setItems(data.data||[])
   if(!data.data?.length)setError('لم نعثر على أعمال مطابقة. جرّب اسماً آخر أو غيّر لغة الأصل.')
  }catch(e){setError(e instanceof Error?e.message:'حدث خطأ أثناء تحميل الأعمال.')}finally{setLoading(false)}
 }
 const openManga=async(m:Manga)=>{
  setSelected(m);setChapterLoading(true);setChapters([]);setError('')
  try{
   const p=new URLSearchParams({limit:'100','translatedLanguage[]':lang.code,'order[chapter]':'asc','contentRating[]':'safe'})
   const r=await fetch('/api/mangadex/manga/'+m.id+'/feed?'+p.toString())
   if(!r.ok)throw new Error('تعذر تحميل قائمة الفصول.')
   const data=await r.json();setChapters(data.data||[])
   if(!data.data?.length)setError('لا توجد فصول متاحة حالياً باللغة '+lang.name+' لهذا العمل.')
  }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل الفصول.')}finally{setChapterLoading(false)}
 }
 useEffect(()=>{search()},[])
 return <section className="page-section manhwa-page">
  <div className="page-heading"><span className="section-kicker">تعلّم من القصص المصوّرة</span><h1>مكتبة المانهوا</h1><p>اكتشف أعمالاً كورية وصينية، واعثر على الفصول المتاحة باللغة التي تتعلّمها: {lang.name}.</p></div>
  <div className="manhwa-tools"><div className="manhwa-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()} placeholder="ابحث باسم المانهوا..." /><button onClick={search} disabled={loading}>بحث</button></div><select value={origin} onChange={e=>setOrigin(e.target.value)}><option value="all">الكورية والصينية</option><option value="ko">الأصل الكوري</option><option value="zh">الأصل الصيني</option></select></div>
  {error&&<div className="manhwa-message">{error}</div>}
  {selected&&<div className="manhwa-detail">
   <button className="back-link" onClick={()=>{setSelected(null);setError('')}}><ChevronLeft size={17}/> العودة إلى المكتبة</button>
   <div className="manhwa-detail-head">{coverOf(selected)&&<img src={coverOf(selected)} alt="" />}<div><span className="section-kicker">{selected.attributes.originalLanguage==='ko'?'أصل كوري':'أصل صيني'} · {selected.attributes.status==='completed'?'مكتملة':'مستمرة'}</span><h2>{titleOf(selected)}</h2><p>{selected.attributes.description?.ar||selected.attributes.description?.en||'لا يتوفر وصف مترجم لهذا العمل.'}</p></div></div>
   <h3 className="manhwa-chapter-title"><Languages size={18}/> الفصول المتاحة باللغة {lang.name}</h3>
   {chapterLoading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ تحميل الفصول...</div>:<div className="manhwa-chapters">{chapters.map(c=><a key={c.id} href={'https://mangadex.org/chapter/'+c.id} target="_blank" rel="noreferrer"><span><b>الفصل {c.attributes.chapter||'—'}</b><small>{c.attributes.title||'بدون عنوان'} · {c.attributes.pages} صفحة</small></span><ExternalLink size={16}/></a>)}</div>}
   <p className="manhwa-credit">الفصول تُفتح على MangaDex مع حفظ نسب العمل لمجموعات الترجمة وحقوق أصحابها.</p>
  </div>}
  {!selected&&<>{loading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ استكشاف المكتبة...</div>:<div className="manhwa-grid">{items.map(m=><button className="manhwa-card" key={m.id} onClick={()=>openManga(m)}>{coverOf(m)?<img src={coverOf(m)} alt="" loading="lazy"/>:<div className="manhwa-cover-placeholder"><BookOpen/></div>}<span className="manhwa-card-copy"><b>{titleOf(m)}</b><small>{m.attributes.originalLanguage==='ko'?'كورية':'صينية'} · {m.attributes.year||'—'}</small></span></button>)}</div>}
  <div className="manhwa-footer"><span>المصدر: MangaDex API</span><a href="https://mangadex.org" target="_blank" rel="noreferrer">زيارة MangaDex <ExternalLink size={14}/></a><button onClick={search}><RefreshCw size={14}/> تحديث المكتبة</button></div></>}
 </section>
}
