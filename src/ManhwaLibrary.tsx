import { useEffect, useState } from 'react'
import { Search, BookOpen, Languages, ExternalLink, LoaderCircle, ChevronLeft, RefreshCw, Eye, EyeOff, ScanText } from 'lucide-react'

type Manga = { id:string; attributes:{ title:Record<string,string>; description?:Record<string,string>; originalLanguage:string; status:string; year?:number }; relationships?:Array<{type:string; attributes?:{fileName?:string}}> }
type Chapter = { id:string; attributes:{ chapter?:string|null; title?:string|null; translatedLanguage:string; pages:number; publishAt:string }; relationships?:Array<{type:string; attributes?:{name?:string}}> }
type Page = { url:string; text?:string; translated?:string; busy?:boolean; error?:string }
const languages:Record<string,{name:string;code:string}> = {
 JP:{name:'اليابانية',code:'ja'}, KR:{name:'الكورية',code:'ko'}, CN:{name:'الصينية',code:'zh-CN'}, FR:{name:'الفرنسية',code:'fr'}, ES:{name:'الإسبانية',code:'es'}, EN:{name:'الإنجليزية',code:'en'}, IT:{name:'الإيطالية',code:'it'}, RU:{name:'الروسية',code:'ru'}
}
const titleOf=(m:Manga)=>m.attributes.title.ar||m.attributes.title.en||Object.values(m.attributes.title)[0]||'عمل بلا عنوان'
const coverOf=(m:Manga)=>{const c=m.relationships?.find(r=>r.type==='cover_art')?.attributes?.fileName;return c?'/api/mangadex-image?url='+encodeURIComponent('https://uploads.mangadex.org/covers/'+m.id+'/'+c+'.256.jpg'):''}
declare global { interface Window { Tesseract?: any } }
let tesseractPromise:Promise<any>|null=null
function loadOcr(){if(window.Tesseract)return Promise.resolve(window.Tesseract);if(!tesseractPromise)tesseractPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(new Error('تعذر تشغيل OCR'));s.onerror=()=>reject(new Error('تعذر تحميل محرك قراءة النصوص'));document.head.appendChild(s)});return tesseractPromise}
export default function ManhwaLibrary({targetLanguage}:{targetLanguage:string}){
 const [query,setQuery]=useState('')
 const [origin,setOrigin]=useState('all')
 const [items,setItems]=useState<Manga[]>([])
 const [selected,setSelected]=useState<Manga|null>(null)
 const [chapters,setChapters]=useState<Chapter[]>([])
 const [loading,setLoading]=useState(false)
 const [error,setError]=useState('')
 const [chapterLoading,setChapterLoading]=useState(false)
 const [reading,setReading]=useState<Chapter|null>(null)
 const [pages,setPages]=useState<Page[]>([])
 const [pagesLoading,setPagesLoading]=useState(false)
 const [showOriginal,setShowOriginal]=useState(true)
 const lang=languages[targetLanguage]||languages.JP
 const search=async()=>{
  setLoading(true);setError('');setSelected(null);setChapters([])
  try{
   const p=new URLSearchParams({limit:'24',offset:'0','includes[]':'cover_art','order[followedCount]':'desc','contentRating[]':'safe'})
   if(query.trim())p.set('title',query.trim())
   if(origin==='all'){p.append('originalLanguage[]','ko');p.append('originalLanguage[]','zh')}else p.append('originalLanguage[]',origin)
   const r=await fetch('/api/mangadex/manga?'+p.toString());if(!r.ok)throw new Error('تعذر الاتصال بمصدر MangaDex حالياً.')
   const data=await r.json();setItems(data.data||[])
   if(!data.data?.length)setError('لم نعثر على أعمال مطابقة. جرّب اسماً آخر أو غيّر لغة الأصل.')
  }catch(e){setError(e instanceof Error?e.message:'حدث خطأ أثناء تحميل الأعمال.')}finally{setLoading(false)}
 }
 const openManga=async(m:Manga)=>{
  setSelected(m);setChapterLoading(true);setChapters([]);setError('')
  try{
   // English is the source chapter language; other languages are only a fallback when no English chapter exists.
   const fetchAllChapters=async(language:string)=>{
    const all:Chapter[]=[];const seen=new Set<string>();let offset=0;let total=Infinity
    while(offset<total){
     const p=new URLSearchParams({limit:'100',offset:String(offset),'translatedLanguage[]':language,'order[chapter]':'asc','contentRating[]':'safe'})
     const r=await fetch('/api/mangadex/manga/'+m.id+'/feed?'+p.toString())
     if(!r.ok)throw new Error('تعذر تحميل قائمة الفصول (HTTP '+r.status+').')
     const data=await r.json();const batch:Chapter[]=Array.isArray(data.data)?data.data:[]
     total=Number(data.total)||0
     for(const chapter of batch){if(chapter?.id&&!seen.has(chapter.id)){seen.add(chapter.id);all.push(chapter)}}
     if(!batch.length||batch.length<100)break
     offset+=batch.length
    }
    return all
   }
   let found=await fetchAllChapters('en')
   if(!found.length&&m.attributes.originalLanguage!=='en')found=await fetchAllChapters(m.attributes.originalLanguage)
   setChapters(found);if(!found.length)setError('لم يعثر المصدر على فصول إنجليزية أو بلغتها الأصلية لهذا العمل.')
  }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل الفصول.')}finally{setChapterLoading(false)}
 }
 const openChapter=async(c:Chapter)=>{
  setReading(c);setPages([]);setPagesLoading(true);setError('')
  try{
   const r=await fetch('/api/mangadex/at-home/server/'+c.id);if(!r.ok)throw new Error('تعذر جلب صفحات الفصل.')
   const data=await r.json()
   const base=String(data.baseUrl||'').replace(/\\/$/,'')
   const chapterData=data.chapter||{}
   const hash=chapterData.hash
   const fullPages=Array.isArray(chapterData.data)?chapterData.data:[]
   const saverPages=Array.isArray(chapterData.dataSaver)?chapterData.dataSaver:[]
   const useSaver=fullPages.length===0&&saverPages.length>0
   const chosen=fullPages.length?fullPages:saverPages
   if(!base||!hash||!chosen.length)throw new Error('لم يُرجع MangaDex صوراً صالحة لهذا الفصل. جرّب تحديث الصفحة أو فصلاً آخر.')
   const folder=useSaver?'data-saver':'data'
   setPages(chosen.map((name:string)=>({url:'/api/mangadex-image?url='+encodeURIComponent(base+'/'+folder+'/'+hash+'/'+name)})))
  }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل صفحات الفصل.')}finally{setPagesLoading(false)}
 }
 const translatePage=async(index:number)=>{
  const page=pages[index];if(!page||page.busy||page.translated)return
  setPages(old=>old.map((p,i)=>i===index?{...p,busy:true,error:undefined}:p))
  try{
   const T=await loadOcr();const worker=await T.createWorker('eng')
   const result=await worker.recognize(page.url);await worker.terminate()
   const extracted=String(result.data.text||'').trim()
   if(!extracted)throw new Error('لم يتمكن OCR من قراءة نص واضح في هذه الصفحة.')
   if(lang.code==='en'){setPages(old=>old.map((p,i)=>i===index?{...p,text:extracted,translated:extracted,busy:false}:p));return}
   const chunks=extracted.match(/[\s\S]{1,450}/g)||[extracted];const translated:string[]=[]
   for(const chunk of chunks){const url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(chunk)+'&langpair=en|'+lang.code;const tr=await fetch(url);if(!tr.ok)throw new Error('خدمة الترجمة غير متاحة حالياً.');const json=await tr.json();const value=json.responseData?.translatedText;if(!value)throw new Error('لم تُرجع خدمة الترجمة نتيجة.');translated.push(value)}
   setPages(old=>old.map((p,i)=>i===index?{...p,text:extracted,translated:translated.join('\n'),busy:false}:p))
  }catch(e){setPages(old=>old.map((p,i)=>i===index?{...p,busy:false,error:e instanceof Error?e.message:'تعذرت ترجمة الصفحة.'}:p))}
 }
 useEffect(()=>{search()},[])
 return <section className="page-section manhwa-page">
  <div className="page-heading"><span className="section-kicker">تعلّم من القصص المصوّرة</span><h1>مكتبة المانهوا</h1><p>نستخدم الفصول الإنجليزية كأساس، ثم نستخرج الحوارات ونترجمها إلى {lang.name} داخل الموقع.</p></div>
  {reading&&<div className="manhwa-reader"><div className="manhwa-reader-top"><button className="back-link" onClick={()=>setReading(null)}><ChevronLeft size={17}/> قائمة الفصول</button><h2>الفصل {reading.attributes.chapter||'—'}</h2><button className="manhwa-toggle" onClick={()=>setShowOriginal(v=>!v)}>{showOriginal?<EyeOff size={16}/>:<Eye size={16}/>} {showOriginal?'إخفاء الأصل':'إظهار الأصل'}</button></div>
   <p className="manhwa-reader-note">اضغط «استخراج وترجمة» لكل صفحة. تتم قراءة النص الإنجليزي آلياً ثم ترجمته إلى {lang.name}؛ وقد تختلف دقة OCR حسب الخط وجودة الصورة.</p>
   {pagesLoading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ تحميل صفحات الفصل...</div>:pages.map((p,i)=><article className="manhwa-page-card" key={p.url}><img src={p.url} alt={'صفحة '+(i+1)} loading="lazy"/><div className="manhwa-page-translation"><button onClick={()=>translatePage(i)} disabled={!!p.busy||!!p.translated}><ScanText size={16}/>{p.busy?'جارٍ الاستخراج والترجمة...':p.translated?'تمت معالجة الصفحة':'استخراج وترجمة النص'}</button>{p.error&&<p className="manhwa-message">{p.error}</p>}{p.translated&&<><h4>الترجمة إلى {lang.name}</h4><p dir="auto">{p.translated}</p>{showOriginal&&p.text&&<details><summary>النص الإنجليزي الأصلي</summary><p dir="auto">{p.text}</p></details>}</>}</div></article>)}
  </div>}
  {!reading&&<><div className="manhwa-tools"><div className="manhwa-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()} placeholder="ابحث باسم المانهوا..." /><button onClick={search} disabled={loading}>بحث</button></div><select value={origin} onChange={e=>setOrigin(e.target.value)}><option value="all">الكورية والصينية</option><option value="ko">الأصل الكوري</option><option value="zh">الأصل الصيني</option></select></div>
  {error&&<div className="manhwa-message">{error}</div>}
  {selected&&<div className="manhwa-detail"><button className="back-link" onClick={()=>{setSelected(null);setError('')}}><ChevronLeft size={17}/> العودة إلى المكتبة</button>
   <div className="manhwa-detail-head">{coverOf(selected)&&<img src={coverOf(selected)} alt=""/>}<div><span className="section-kicker">{selected.attributes.originalLanguage==='ko'?'أصل كوري':'أصل صيني'} · {selected.attributes.status==='completed'?'مكتملة':'مستمرة'}</span><h2>{titleOf(selected)}</h2><p>{selected.attributes.description?.ar||selected.attributes.description?.en||'لا يتوفر وصف مترجم لهذا العمل.'}</p></div></div>
   <h3 className="manhwa-chapter-title"><Languages size={18}/> الفصول المتاحة (الإنجليزية أساساً)</h3>
   {chapterLoading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ تحميل الفصول...</div>:<div className="manhwa-chapters">{chapters.map(c=><button key={c.id} onClick={()=>openChapter(c)}><span><b>الفصل {c.attributes.chapter||'—'}</b><small>{c.attributes.title||'بدون عنوان'} · {c.attributes.pages} صفحة · {c.attributes.translatedLanguage.toUpperCase()}</small></span><BookOpen size={16}/></button>)}</div>}
   <p className="manhwa-credit">تُعرض صفحات الفصل داخل الموقع عند توفرها، وتُنسب الأعمال ومجموعات الترجمة إلى أصحابها.</p>
  </div>}
  {!selected&&<>{loading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ استكشاف المكتبة...</div>:<div className="manhwa-grid">{items.map(m=><button className="manhwa-card" key={m.id} onClick={()=>openManga(m)}>{coverOf(m)?<img src={coverOf(m)} alt="" loading="lazy"/>:<div className="manhwa-cover-placeholder"><BookOpen/></div>}<span className="manhwa-card-copy"><b>{titleOf(m)}</b><small>{m.attributes.originalLanguage==='ko'?'كورية':'صينية'} · {m.attributes.year||'—'}</small></span></button>)}</div>}
  <div className="manhwa-footer"><span>المصدر: MangaDex API</span><a href="https://mangadex.org" target="_blank" rel="noreferrer">زيارة MangaDex <ExternalLink size={14}/></a><button onClick={search}><RefreshCw size={14}/> تحديث المكتبة</button></div></>}
  </>}
 </section>
}
