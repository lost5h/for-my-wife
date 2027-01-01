import { useEffect, useState } from 'react'
import { Search, BookOpen, Languages, ExternalLink, LoaderCircle, ChevronLeft, RefreshCw, ScanText, Eye, EyeOff } from 'lucide-react'

type Manga = { id:string; attributes:{ title:Record<string,string>; description?:Record<string,string>; originalLanguage:string; status:string; year?:number }; relationships?:Array<{type:string; attributes?:{fileName?:string}}> }
type Chapter = { id:string; source?:'mangadex'|'comick'; sourceName?:string; attributes:{ chapter?:string|null; title?:string|null; translatedLanguage:string; pages:number; publishAt:string }; relationships?:Array<{type:string; attributes?:{name?:string}}> }
type Overlay = { text:string; left:number; top:number; width:number; height:number }
type Page = { url:string; overlays?:Overlay[]; busy?:boolean; error?:string }
const languages:Record<string,{name:string;code:string;ocr:string}> = {
 JP:{name:'اليابانية',code:'ja',ocr:'jpn'}, KR:{name:'الكورية',code:'ko',ocr:'kor'}, CN:{name:'الصينية',code:'zh-CN',ocr:'chi_sim'}, FR:{name:'الفرنسية',code:'fr',ocr:'fra'}, ES:{name:'الإسبانية',code:'es',ocr:'spa'}, EN:{name:'الإنجليزية',code:'en',ocr:'eng'}, IT:{name:'الإيطالية',code:'it',ocr:'ita'}, RU:{name:'الروسية',code:'ru',ocr:'rus'}
}
const sourceLanguages:Record<string,{code:string;ocr:string;name:string}> = {
 en:{code:'en',ocr:'eng',name:'الإنجليزية'}, ja:{code:'ja',ocr:'jpn',name:'اليابانية'}, ko:{code:'ko',ocr:'kor',name:'الكورية'}, zh:{code:'zh-CN',ocr:'chi_sim',name:'الصينية'}, fr:{code:'fr',ocr:'fra',name:'الفرنسية'}, es:{code:'es',ocr:'spa',name:'الإسبانية'}, it:{code:'it',ocr:'ita',name:'الإيطالية'}, ru:{code:'ru',ocr:'rus',name:'الروسية'}
}
const titleOf=(m:Manga)=>m.attributes.title.ar||m.attributes.title.en||Object.values(m.attributes.title)[0]||'عمل بلا عنوان'
const coverOf=(m:Manga)=>{const c=m.relationships?.find(r=>r.type==='cover_art')?.attributes?.fileName;return c?'/api/mangadex-image?url='+encodeURIComponent('https://uploads.mangadex.org/covers/'+m.id+'/'+c+'.256.jpg'):''}
declare global { interface Window { Tesseract?: any } }
let tesseractPromise:Promise<any>|null=null
function loadOcr(){if(window.Tesseract)return Promise.resolve(window.Tesseract);if(!tesseractPromise)tesseractPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(new Error('تعذر تشغيل محرك قراءة النصوص'));s.onerror=()=>reject(new Error('تعذر تحميل محرك قراءة النصوص'));document.head.appendChild(s)});return tesseractPromise}
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
async function translateText(text:string,from:string,to:string){
 if(from===to)return text
 const url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(text)+'&langpair='+encodeURIComponent(from+'|'+to)
 const response=await fetch(url)
 if(!response.ok)throw new Error('خدمة الترجمة غير متاحة حالياً.')
 const data=await response.json()
 const value=data.responseData?.translatedText
 if(!value||data.responseStatus>200)throw new Error(data.responseDetails||'لم تُرجع خدمة الترجمة نتيجة.')
 return String(value)
}
function imageSize(url:string){return new Promise<{width:number;height:number}>((resolve,reject)=>{const img=new Image();img.onload=()=>resolve({width:img.naturalWidth,height:img.naturalHeight});img.onerror=()=>reject(new Error('تعذر قراءة أبعاد صورة الصفحة.'));img.src=url})}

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
 const [translationLanguage,setTranslationLanguage]=useState(targetLanguage in languages?targetLanguage:'AR')
 const [translationActive,setTranslationActive]=useState(false)
 const [translationBusy,setTranslationBusy]=useState(false)
 const [readerError,setReaderError]=useState('')
 const lang=languages[translationLanguage]||{name:'العربية',code:'ar',ocr:'ara'}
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
   const originalLanguage=m.attributes.originalLanguage
   if(!['ko','zh'].includes(originalLanguage))throw new Error('هذا القسم مخصص حالياً للمانهوا الكورية والصينية.')
   const all:Chapter[]=[];const seen=new Set<string>();let offset=0;let total=Infinity
   // MangaDex is queried for English chapters only; Comick is then merged as the additional English community source.
   try{
    while(offset<total){
     const p=new URLSearchParams({limit:'100',offset:String(offset),'order[chapter]':'asc','contentRating[]':'safe','includes[]':'scanlation_group'})
     p.append('translatedLanguage[]','en')
     const r=await fetch('/api/mangadex/manga/'+m.id+'/feed?'+p.toString())
     if(r.status===429){await wait(1200);continue}
     if(!r.ok)throw new Error('MangaDex HTTP '+r.status)
     const data=await r.json();const batch:Chapter[]=Array.isArray(data.data)?data.data.map((c:Chapter)=>({...c,source:'mangadex',sourceName:'MangaDex'})):[]
     total=Number(data.total)||0
     for(const chapter of batch){if(chapter?.id&&!seen.has(chapter.id)){seen.add(chapter.id);all.push(chapter)}}
     if(!batch.length||batch.length<100)break
     offset+=batch.length
     await wait(250)
    }
   }catch(sourceError){console.warn('MangaDex English chapters:',sourceError)}
   try{
    const title=m.attributes.title.en||m.attributes.title['ja-ro']||Object.values(m.attributes.title)[0]||''
    if(title.trim()){
     const searchUrl=new URL('/api/comick/v1.0/search/',location.origin)
     searchUrl.searchParams.set('q',title.trim().slice(0,100));searchUrl.searchParams.set('type','comic');searchUrl.searchParams.set('limit','20');searchUrl.searchParams.set('page','1');searchUrl.searchParams.set('tachiyomi','true');searchUrl.searchParams.set('showall','true')
     const searchResponse=await fetch(searchUrl.toString())
     if(searchResponse.ok){
      const searchData=await searchResponse.json();const results=Array.isArray(searchData.data)?searchData.data:[]
      const normalize=(value:string)=>value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
      const wanted=normalize(title)
      const match=results.find((x:any)=>normalize(String(x.title||''))===wanted)||results.find((x:any)=>{const found=normalize(String(x.title||''));return found&&wanted&&(found.includes(wanted)||wanted.includes(found))})
      const hid=String(match?.hid||'').trim()
      if(hid&&/^[A-Za-z0-9_-]+$/.test(hid)){
       let page=1,totalChapters=Infinity
       while(page<=Math.ceil(totalChapters/300)&&page<=30){
        const chapterUrl=new URL('/api/comick/comic/'+encodeURIComponent(hid)+'/chapters',location.origin)
        chapterUrl.searchParams.set('lang','en');chapterUrl.searchParams.set('chap-order','1');chapterUrl.searchParams.set('limit','300');chapterUrl.searchParams.set('page',String(page));chapterUrl.searchParams.set('tachiyomi','true')
        const chapterResponse=await fetch(chapterUrl.toString())
        if(!chapterResponse.ok)break
        const payload=await chapterResponse.json();const rows=Array.isArray(payload.chapters)?payload.chapters:[]
        totalChapters=Number(payload.total)||Number(payload.total_count)||(rows.length===300?page*300+1:rows.length)
        for(const item of rows){
         const id=String(item.hid||'').trim()
         if(!id||!/^([A-Za-z0-9_-]+)$/.test(id))continue
         all.push({id,source:'comick',sourceName:'Comick',attributes:{chapter:item.chap==null?'':String(item.chap),title:item.title||null,translatedLanguage:'en',pages:0,publishAt:item.publish_at||item.created_at||''}})
        }
        if(!rows.length||rows.length<300)break
        page++
        await wait(180)
       }
      }
     }
    }
   }catch(sourceError){console.warn('Comick English chapter source:',sourceError)}
   // Merge by chapter number. Prefer Comick's English entry where both catalogs list the same number.
   const byNumber=new Map<string,Chapter>()
   for(const chapter of all){
    const number=String(chapter.attributes.chapter||'').trim()
    const key=number?number.toLocaleLowerCase():'id:'+chapter.id
    const existing=byNumber.get(key)
    if(!existing||(chapter.source==='comick'&&existing.source!=='comick'))byNumber.set(key,chapter)
   }
   const merged=[...byNumber.values()]
   merged.sort((a,b)=>{
    const an=Number(a.attributes.chapter),bn=Number(b.attributes.chapter)
    if(Number.isFinite(an)&&Number.isFinite(bn)&&an!==bn)return an-bn
    return (a.attributes.chapter||'').localeCompare(b.attributes.chapter||'',undefined,{numeric:true})
   })
   setChapters(merged)
   if(!merged.length)setError('لم نعثر على فصول إنجليزية لهذا العمل في MangaDex أو Comick. قد لا تكون الفصول متاحة في هذين المصدرين.')
  }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل الفصول.')}finally{setChapterLoading(false)}
 }
 const openChapter=async(c:Chapter)=>{
  setReading(c);setPages([]);setPagesLoading(true);setTranslationActive(false);setReaderError('')
  try{
   if(c.source==='comick'){
    const r=await fetch('/api/comick/chapter/'+encodeURIComponent(c.id)+'?tachiyomi=true')
    if(!r.ok)throw new Error('تعذر جلب صفحات الفصل من Comick (HTTP '+r.status+').')
    const data=await r.json();const chapter=data.chapter||data.data?.chapter||{}
    const images=Array.isArray(chapter.md_images)?chapter.md_images:[]
    const urls=images.map((image:any)=>String(image?.b2key||'')).filter(Boolean)
    if(!urls.length)throw new Error('لم يُرجع Comick صور صفحات لهذا الفصل.')
    setPages(urls.map((key:string)=>({url:'/api/mangadex-image?url='+encodeURIComponent('https://meo.comick.pictures/'+key)})))
   }else{
    const r=await fetch('/api/mangadex/at-home/server/'+c.id);if(!r.ok)throw new Error('تعذر جلب صفحات الفصل (HTTP '+r.status+').')
    const data=await r.json()
    const base=String(data.baseUrl||'').replace(/\/$/,'')
    const chapterData=data.chapter||{}
    const hash=chapterData.hash
    const fullPages=Array.isArray(chapterData.data)?chapterData.data:[]
    const saverPages=Array.isArray(chapterData.dataSaver)?chapterData.dataSaver:[]
    const useSaver=fullPages.length===0&&saverPages.length>0
    const chosen=fullPages.length?fullPages:saverPages
    if(!base||!hash||!chosen.length)throw new Error('لم يُرجع المصدر صوراً صالحة لهذا الفصل.')
    const folder=useSaver?'data-saver':'data'
    setPages(chosen.map((name:string)=>({url:'/api/mangadex-image?url='+encodeURIComponent(base+'/'+folder+'/'+hash+'/'+name)})))
   }
  }catch(e){setReaderError(e instanceof Error?e.message:'تعذر تحميل صفحات الفصل.')}finally{setPagesLoading(false)}
 }
 const translateChapter=async()=>{
  if(!reading||!selected||translationBusy)return
  const source=sourceLanguages[reading.attributes.translatedLanguage]||sourceLanguages[selected.attributes.originalLanguage]
  if(!source){setReaderError('لغة الأصل غير مدعومة حالياً.');return}
  if(source.code===lang.code){setReaderError('الفصل منشور باللغة المختارة بالفعل.');setTranslationActive(false);return}
  setTranslationBusy(true);setReaderError('')
  let worker:any
  try{
   const T=await loadOcr()
   worker=await T.createWorker(source.ocr)
   const updated=[...pages]
   const cache=new Map<string,string>()
   const translateCached=async(value:string)=>{
    const key=value.trim()
    if(cache.has(key))return cache.get(key)!
    const translated=await translateText(key,source.code,lang.code)
    cache.set(key,translated);return translated
   }
   for(let i=0;i<updated.length;i++){
    if(updated[i].overlays?.length)continue
    setPages(old=>old.map((p,index)=>index===i?{...p,busy:true,error:undefined}:p))
    try{
     const [result,size]=await Promise.all([worker.recognize(updated[i].url),imageSize(updated[i].url)])
     const lines=(result.data.lines||[]).filter((line:any)=>String(line.text||'').trim().length>1&&line.bbox)
     // Translate several speech lines at once rather than waiting for each network request.
     const translatedLines:string[]=[]
     for(let start=0;start<lines.length;start+=4){
      const group=lines.slice(start,start+4)
      const values=await Promise.all(group.map((line:any)=>translateCached(String(line.text).trim())))
      translatedLines.push(...values)
     }
     const overlays:Overlay[]=lines.map((line:any,index:number)=>{
      const box=line.bbox
      return {text:translatedLines[index],left:box.x0/size.width*100,top:box.y0/size.height*100,width:(box.x1-box.x0)/size.width*100,height:(box.y1-box.y0)/size.height*100}
     })
     updated[i]={...updated[i],overlays}
     setPages(old=>old.map((p,index)=>index===i?{...p,overlays,busy:false}:p))
    }catch(e){
     const message=e instanceof Error?e.message:'تعذرت ترجمة هذه الصفحة.'
     updated[i]={...updated[i],error:message}
     setPages(old=>old.map((p,index)=>index===i?{...p,busy:false,error:message}:p))
    }
   }
   setTranslationActive(true)
   if(updated.some(p=>p.error))setReaderError('ترجمت الصفحات الممكنة، لكن تعذرت معالجة بعض الصفحات. يمكنك إعادة المحاولة.')
  }catch(e){setReaderError(e instanceof Error?e.message:'تعذرت تهيئة الترجمة.')}finally{if(worker)await worker.terminate();setTranslationBusy(false)}
 }
 useEffect(()=>{search()},[])
 return <section className="page-section manhwa-page">
  <div className="page-heading"><span className="section-kicker">تعلّم من القصص المصوّرة</span><h1>مكتبة المانهوا</h1><p>اقرأ الفصل بصورته الأصلية، ثم اختر ترجمة الحوارات إلى اللغة التي تتعلمها.</p></div>
  {reading&&<div className="manhwa-reader">
   <div className="manhwa-reader-top"><button className="back-link" onClick={()=>setReading(null)}><ChevronLeft size={17}/> قائمة الفصول</button><h2>{titleOf(selected!)} · الفصل {reading.attributes.chapter||'—'}</h2></div>
   <div className="manhwa-translate-toolbar"><div><Languages size={18}/><b>ترجمة الفصل</b><small>تظهر الترجمة فوق فقاعات الحوار مع الحفاظ على صورة الصفحة.</small></div><select value={translationLanguage} onChange={e=>{setTranslationLanguage(e.target.value);setTranslationActive(false);setPages(old=>old.map(p=>({...p,overlays:undefined,error:undefined})))}}><option value="AR">العربية</option>{Object.entries(languages).map(([key,value])=><option key={key} value={key}>{value.name}</option>)}</select><button onClick={translateChapter} disabled={translationBusy||pagesLoading||!pages.length}><ScanText size={16}/>{translationBusy?'جارٍ ترجمة الفصل...':'ترجمة'}</button><button className="manhwa-toggle" onClick={()=>setTranslationActive(v=>!v)} disabled={!pages.some(p=>p.overlays?.length)}>{translationActive?<EyeOff size={16}/>:<Eye size={16}/>} {translationActive?'إظهار الأصل':'إظهار الترجمة'}</button></div>
   {readerError&&<p className="manhwa-message">{readerError}</p>}
   {pagesLoading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ تحميل صفحات الفصل...</div>:pages.map((p,i)=><article className="manhwa-page-card" key={p.url}><div className="manhwa-image-stage"><img src={p.url} alt={'صفحة '+(i+1)} loading="lazy"/>{translationActive&&p.overlays?.map((o,j)=><div className="manhwa-bubble-translation" key={j} style={{left:o.left+'%',top:o.top+'%',width:o.width+'%',height:o.height+'%'}} dir="auto">{o.text}</div>)}</div>{p.busy&&<p className="manhwa-reader-note">جارٍ ترجمة الصفحة {i+1}...</p>}{p.error&&<p className="manhwa-message">{p.error}</p>}</article>)}
  </div>}
  {!reading&&<><div className="manhwa-tools"><div className="manhwa-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()} placeholder="ابحث باسم المانهوا..." /><button onClick={search} disabled={loading}>بحث</button></div><select value={origin} onChange={e=>setOrigin(e.target.value)}><option value="all">الكورية والصينية</option><option value="ko">الأصل الكوري</option><option value="zh">الأصل الصيني</option></select></div>
  {error&&<div className="manhwa-message">{error}</div>}
  {selected&&<div className="manhwa-detail"><button className="back-link" onClick={()=>{setSelected(null);setError('')}}><ChevronLeft size={17}/> العودة إلى المكتبة</button>
   <div className="manhwa-detail-head">{coverOf(selected)&&<img src={coverOf(selected)} alt=""/>}<div><span className="section-kicker">{selected.attributes.originalLanguage==='ko'?'أصل كوري':'أصل صيني'} · {selected.attributes.status==='completed'?'مكتملة':'مستمرة'}</span><h2>{titleOf(selected)}</h2><p>{selected.attributes.description?.ar||selected.attributes.description?.en||'لا يتوفر وصف مترجم لهذا العمل.'}</p></div></div>
   <h3 className="manhwa-chapter-title"><Languages size={18}/> الفصول المتاحة للترجمة ({chapters.length})</h3>
   {chapterLoading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ تحميل جميع الفصول...</div>:<div className="manhwa-chapters">{chapters.map(c=><button key={c.id} onClick={()=>openChapter(c)}><span><b>الفصل {c.attributes.chapter||'—'}</b><small>{c.attributes.title||'بدون عنوان'} · {c.attributes.pages?c.attributes.pages+' صفحة · ':''}{sourceLanguages[c.attributes.translatedLanguage]?.name||c.attributes.translatedLanguage.toUpperCase()} · {c.sourceName||'MangaDex'}</small></span><BookOpen size={16}/></button>)}</div>}
   <p className="manhwa-credit">نجمع الفصول الإنجليزية من MangaDex وComick، ونستخدم لغة كل فصل الفعلية عند قراءة النص وترجمته.</p>
  </div>}
  {!selected&&<>{loading?<div className="manhwa-loading"><LoaderCircle className="spin"/> جارٍ استكشاف المكتبة...</div>:<div className="manhwa-grid">{items.map(m=><button className="manhwa-card" key={m.id} onClick={()=>openManga(m)}>{coverOf(m)?<img src={coverOf(m)} alt="" loading="lazy"/>:<div className="manhwa-cover-placeholder"><BookOpen/></div>}<span className="manhwa-card-copy"><b>{titleOf(m)}</b><small>{m.attributes.originalLanguage==='ko'?'كورية':'صينية'} · {m.attributes.year||'—'}</small></span></button>)}</div>}
  <div className="manhwa-footer"><span>المصادر: MangaDex + Comick</span><a href="https://mangadex.org" target="_blank" rel="noreferrer">زيارة MangaDex <ExternalLink size={14}/></a><button onClick={search}><RefreshCw size={14}/> تحديث المكتبة</button></div></>}
  </>}
 </section>
}
