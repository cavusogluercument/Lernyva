(function(root){
'use strict';
const catalog=Object.freeze({
TYT:['Türkçe','Temel Matematik','Geometri','Tarih','Coğrafya','Felsefe','Din Kültürü','Fizik','Kimya','Biyoloji'],
AYT:['Matematik','Geometri','Fizik','Kimya','Biyoloji','Türk Dili ve Edebiyatı','Tarih','Coğrafya','Felsefe Grubu','Din Kültürü'],
YDT:['Kelime','Dil Bilgisi','Okuma','Çeviri'],
DGS:['Sayısal Yetenek','Sözel Yetenek'],
ALES:['Sayısal Yetenek','Sözel Yetenek'],
YDS:['Kelime','Dil Bilgisi','Okuma','Çeviri'],
'YÖKDİL-Fen':['Kelime','Dil Bilgisi','Fen Bilimleri Okuma','Çeviri'],
'YÖKDİL-Sağlık':['Kelime','Dil Bilgisi','Sağlık Bilimleri Okuma','Çeviri'],
'YÖKDİL-Sosyal':['Kelime','Dil Bilgisi','Sosyal Bilimler Okuma','Çeviri'],
"KPSS-Lisans":["Türkçe","Matematik","Geometri","Tarih","Coğrafya","Vatandaşlık","Güncel Bilgiler"],
"KPSS-Önlisans":["Türkçe","Matematik","Geometri","Tarih","Coğrafya","Vatandaşlık","Güncel Bilgiler"],
"KPSS-Ortaöğretim":["Türkçe","Matematik","Geometri","Tarih","Coğrafya","Vatandaşlık","Güncel Bilgiler"],
"KPSS-A":["Hukuk","İktisat","Maliye","Muhasebe","İşletme","Kamu Yönetimi","Uluslararası İlişkiler","Çalışma Ekonomisi","İstatistik"],
"MEB-AGS":["Sözel Yetenek","Sayısal Yetenek","Tarih","Türkiye Coğrafyası","Eğitimin Temelleri","Mevzuat"],
"ÖABT-Matematik":["Alan Bilgisi","Alan Eğitimi"],
"ÖABT-Türkçe":["Alan Bilgisi","Alan Eğitimi"],
"ÖABT-Fen":["Alan Bilgisi","Alan Eğitimi"],
"IELTS-Academic":["Reading","Listening","Writing","Speaking","Vocabulary","Grammar"],
"IELTS-General":["Reading","Listening","Writing","Speaking","Vocabulary","Grammar"],
DUS:["Anatomi","Histoloji ve Embriyoloji","Fizyoloji","Tıbbi Biyokimya","Tıbbi Mikrobiyoloji","Tıbbi Patoloji","Tıbbi Farmakoloji","Tıbbi Biyoloji ve Genetik","Restoratif Diş Tedavisi","Protetik Diş Tedavisi","Ağız, Diş ve Çene Cerrahisi","Ağız, Diş ve Çene Radyolojisi","Periodontoloji","Ortodonti","Endodonti","Çocuk Diş Hekimliği"],
"TOEFL-iBT":["Reading","Listening","Writing","Speaking","Vocabulary","Grammar"]
});
Object.values(catalog).forEach(Object.freeze);
function summarize(correct,wrong,blank,penalty){
 if(![correct,wrong,blank].every(x=>Number.isSafeInteger(x)&&x>=0)||![0,0.25,1/3].includes(penalty))throw Error('Invalid result');
 return {correct,wrong,blank,net:correct-wrong*penalty,accuracy:correct+wrong?correct/(correct+wrong):null};
}
function plan(exam,records){
 if(!Object.hasOwn(catalog,exam))throw Error('Unknown exam');
 return catalog[exam].map(topic=>{
 const rows=records.filter(r=>r.exam===exam&&r.topic===topic);
 const correct=rows.reduce((s,r)=>s+r.correct,0),wrong=rows.reduce((s,r)=>s+r.wrong,0);
 return {topic,attempted:correct+wrong,accuracy:correct+wrong?correct/(correct+wrong):null};
 }).sort((a,b)=>(a.accuracy??-1)-(b.accuracy??-1));
}
function dusSection(topic){const i=catalog.DUS.indexOf(topic);return i<0?null:i<8?'basic':'clinical';}
function dusPool(questions,section='all'){if(!['all','basic','clinical'].includes(section))throw Error('Invalid DUS section');return questions.filter(q=>q.exam==='DUS'&&dusSection(q.topic)&&(section==='all'||dusSection(q.topic)===section));}
root.BILVIONEXAMS34=Object.freeze({catalog,summarize,plan,dusSection,dusPool});
})(globalThis);
