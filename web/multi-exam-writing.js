(function(root){'use strict';
const tasks=Object.freeze({
'IELTS-Academic':Object.freeze([{id:'academic-1',title:'Writing Task 1',minutes:20,words:150,prompt:'A library recorded 120, 180 and 240 visitors on Monday, Tuesday and Wednesday respectively. Summarise the main features and compare the figures.'},{id:'academic-2',title:'Writing Task 2',minutes:40,words:250,prompt:'Some people believe university education should be free for everyone. Discuss both views and give your own opinion.'}].map(Object.freeze)),
'IELTS-General':Object.freeze([{id:'general-1',title:'Writing Task 1',minutes:20,words:150,prompt:'Write a letter to your landlord about a broken heater. Describe the problem, explain its impact and request a repair.'},{id:'general-2',title:'Writing Task 2',minutes:40,words:250,prompt:'Some people prefer working from home, while others prefer working in an office. Discuss both views and give your opinion.'}].map(Object.freeze))});
function count(text){if(typeof text!=='string'||text.length>30000)throw Error('Invalid draft');return (text.trim().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;}
function assess(exam,id,text){const task=tasks[exam]?.find(t=>t.id===id);if(!task)throw Error('Unknown task');const words=count(text);return {words,minimum:task.words,remaining:Math.max(0,task.words-words),meetsMinimum:words>=task.words};}
root.BILVIONWRITING34=Object.freeze({tasks,count,assess});
})(globalThis);
