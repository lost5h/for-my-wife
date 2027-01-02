export type SpeakingTurn = { prompt: string; meaning: string; answer: string; options: string[]; pronunciation: string }
export type SpeakingScenario = { title: string; context: string; turns: SpeakingTurn[] }
const bank: Record<string, SpeakingScenario[]> = {
 JP: [{title:'التعارف لأول مرة',context:'تلتقي بشخص جديد وتبدأ حديثاً مهذباً.',turns:[
  {prompt:'こんにちは。',meaning:'مرحباً.',answer:'こんにちは。',options:['こんにちは。','さようなら。','ありがとう。'],pronunciation:'こんにちは'},
  {prompt:'はじめまして。',meaning:'تشرفت بلقائك.',answer:'こちらこそ。',options:['こちらこそ。','いいえ。','水をください。'],pronunciation:'こちらこそ'},
  {prompt:'ありがとうございます。',meaning:'شكراً جزيلاً.',answer:'どういたしまして。',options:['どういたしまして。','おはよう。','駅です。'],pronunciation:'ありがとうございます'}]},
 {title:'في المقهى',context:'تطلب مشروباً بأدب.',turns:[
  {prompt:'何を飲みますか。',meaning:'ماذا تريد أن تشرب؟',answer:'水をください。',options:['水をください。','学校へ行きます。','さようなら。'],pronunciation:'水をください'},
  {prompt:'ありがとうございます。',meaning:'شكراً.',answer:'どういたしまして。',options:['どういたしまして。','これは本です。','いいえ、学生です。'],pronunciation:'どういたしまして'}]}],
 KR: [{title:'التعارف لأول مرة',context:'تبدأ حديثاً مهذباً مع شخص جديد.',turns:[
  {prompt:'안녕하세요.',meaning:'مرحباً.',answer:'안녕하세요.',options:['안녕하세요.','안녕히 가세요.','감사합니다.'],pronunciation:'안녕하세요'},
  {prompt:'만나서 반가워요.',meaning:'تشرفت بلقائك.',answer:'저도 반가워요.',options:['저도 반가워요.','물이요.','아니요.'],pronunciation:'저도 반가워요'},
  {prompt:'감사합니다.',meaning:'شكراً.',answer:'천만에요.',options:['천만에요.','안녕하세요.','학교예요.'],pronunciation:'감사합니다'}]}],
 CN: [{title:'التعارف لأول مرة',context:'تتعرف إلى شخص وتتبادل التحية.',turns:[
  {prompt:'你好！',meaning:'مرحباً!',answer:'你好！',options:['你好！','再见！','谢谢！'],pronunciation:'你好'},
  {prompt:'很高兴认识你。',meaning:'سعيد بمعرفتك.',answer:'我也很高兴。',options:['我也很高兴。','我不喝水。','多少钱？'],pronunciation:'我也很高兴'},
  {prompt:'谢谢！',meaning:'شكراً!',answer:'不客气。',options:['不客气。','你好。','再见。'],pronunciation:'谢谢'}]}],
 FR: [{title:'التعارف لأول مرة',context:'تلتقي بشخص في مناسبة.',turns:[
  {prompt:'Bonjour !',meaning:'مرحباً!',answer:'Bonjour !',options:['Bonjour !','Au revoir !','Merci !'],pronunciation:'Bonjour'},
  {prompt:'Enchanté(e).',meaning:'تشرفت بلقائك.',answer:'Moi aussi.',options:['Moi aussi.','De l’eau, s’il vous plaît.','Non merci.'],pronunciation:'Moi aussi'},
  {prompt:'Merci beaucoup.',meaning:'شكراً جزيلاً.',answer:'Je vous en prie.',options:['Je vous en prie.','À demain.','Je suis étudiant.'],pronunciation:'Je vous en prie'}]}],
 ES: [{title:'التعارف لأول مرة',context:'تبدأ محادثة ودية.',turns:[
  {prompt:'¡Hola!',meaning:'مرحباً!',answer:'¡Hola!',options:['¡Hola!','¡Adiós!','¡Gracias!'],pronunciation:'Hola'},
  {prompt:'Mucho gusto.',meaning:'تشرفت بلقائك.',answer:'Igualmente.',options:['Igualmente.','Quiero agua.','No, gracias.'],pronunciation:'Igualmente'},
  {prompt:'Muchas gracias.',meaning:'شكراً جزيلاً.',answer:'De nada.',options:['De nada.','Buenos días.','¿Cuánto cuesta?'],pronunciation:'De nada'}]}],
 EN: [{title:'Meeting someone',context:'You meet someone and start a polite conversation.',turns:[
  {prompt:'Hello!',meaning:'مرحباً!',answer:'Hello!',options:['Hello!','Goodbye!','Thank you!'],pronunciation:'Hello'},
  {prompt:'Nice to meet you.',meaning:'تشرفت بلقائك.',answer:'Nice to meet you too.',options:['Nice to meet you too.','I would like water.','No, thanks.'],pronunciation:'Nice to meet you too'},
  {prompt:'Thank you very much.',meaning:'شكراً جزيلاً.',answer:'You’re welcome.',options:['You’re welcome.','Good morning.','How much is it?'],pronunciation:'You’re welcome'}]}],
 IT: [{title:'التعارف لأول مرة',context:'تتعرف إلى شخص في لقاء اجتماعي.',turns:[
  {prompt:'Ciao!',meaning:'مرحباً!',answer:'Ciao!',options:['Ciao!','Arrivederci!','Grazie!'],pronunciation:'Ciao'},
  {prompt:'Piacere.',meaning:'تشرفت بلقائك.',answer:'Piacere mio.',options:['Piacere mio.','Vorrei acqua.','No, grazie.'],pronunciation:'Piacere mio'},
  {prompt:'Grazie mille.',meaning:'شكراً جزيلاً.',answer:'Prego.',options:['Prego.','Buongiorno.','Quanto costa?'],pronunciation:'Prego'}]}],
 RU: [{title:'التعارف لأول مرة',context:'تبدأ محادثة رسمية بسيطة.',turns:[
  {prompt:'Здравствуйте!',meaning:'مرحباً!',answer:'Здравствуйте!',options:['Здравствуйте!','До свидания!','Спасибо!'],pronunciation:'Здравствуйте'},
  {prompt:'Очень приятно.',meaning:'تشرفت بلقائك.',answer:'Мне тоже.',options:['Мне тоже.','Я хочу воду.','Нет, спасибо.'],pronunciation:'Мне тоже'},
  {prompt:'Большое спасибо.',meaning:'شكراً جزيلاً.',answer:'Пожалуйста.',options:['Пожалуйста.','Доброе утро.','Сколько стоит?'],pronunciation:'Пожалуйста'}]}]
}
export const speakingLocales: Record<string,string> = {JP:'ja-JP',KR:'ko-KR',CN:'zh-CN',FR:'fr-FR',ES:'es-ES',EN:'en-US',IT:'it-IT',RU:'ru-RU'}
export function getSpeakingPractice(code:string): SpeakingScenario[] { return bank[code] ?? bank.EN }
