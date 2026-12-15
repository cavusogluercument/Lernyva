const MAX_BODY=20000;
const MODES=new Set(['teach','quiz','oral','case','generate']);
function send(res,status,payload){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(payload));}
export default async function handler(req,res){
 if(req.method!=='POST'){res.setHeader('Allow','POST');return send(res,405,{error:'Method not allowed'});}
 if(!process.env.OPENAI_API_KEY)return send(res,503,{error:'AI service is not configured on the server.'});
 try{
  let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>MAX_BODY)return send(res,413,{error:'Request too large.'});}
  const body=JSON.parse(raw);const {mode,exam,topic,level,source,message,history}=body||{};
  if(!MODES.has(mode)||typeof exam!=='string'||exam.length>80||typeof topic!=='string'||topic.length>120||typeof source!=='string'||source.length>12000||typeof message!=='string'||message.length>4000||!Array.isArray(history)||history.length>12)return send(res,400,{error:'Invalid request.'});
  if(!topic.trim()||(!source.trim()&&!message.trim()))return send(res,400,{error:'Topic and source or message are required.'});
  const instructions='You are BILVION Focus AI Tutor. Teach accurately and transparently. Use provided source as the primary authority; distinguish source statements from general knowledge and say when the source is insufficient. Do not invent citations. For medical topics, provide educational information only, flag uncertainty, and never replace a clinician or current guidelines. In oral and quiz modes ask one question at a time and wait for the learner. In clinical case mode prioritize emergency recognition and safe escalation. In generate mode create exam-style questions with five options and a verified answer explanation.';
  const userText=['Mode: '+mode,'Exam: '+exam,'Topic: '+topic,'Level: '+String(level||'intermediate'),'Source notes:\n'+source,'Conversation:\n'+history.map(x=>(x.role==='assistant'?'Tutor':'Student')+': '+String(x.content).slice(0,4000)).join('\n'),'Student message: '+message].join('\n\n');
  const upstream=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.BILVION_AI_MODEL||'gpt-6.3-astra',instructions,input:userText,max_output_tokens:1200,store:false}),signal:AbortSignal.timeout(45000)});
  const data=await upstream.json();if(!upstream.ok)return send(res,502,{error:'AI provider request failed.',request_id:data?.error?.request_id||null});
  const answer=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n').trim();
  if(!answer)return send(res,502,{error:'AI provider returned no text.'});
  return send(res,200,{answer,usage:data.usage||null,model:data.model||null});
 }catch(e){return send(res,500,{error:e?.name==='TimeoutError'?'AI request timed out.':'Unable to process AI request.'});}
}