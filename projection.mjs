import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

const seg=new Intl.Segmenter('und',{granularity:'grapheme'});
const count=s=>Array.from(seg.segment(s)).length;
// Fixed editorial trial settings; not accessibility, translation or WebVTT standards.
export const house=Object.freeze({maxGps:12,maxLine:24,maxRows:2});
const entity=Object.freeze({'&amp;':'&','&lt;':'<','&gt;':'>','&nbsp;':'\u00a0','&lrm;':'\u200e','&rlm;':'\u200f'});
function ms(s){
  const m=/^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(s);
  if(!m)throw Error('Unsupported timestamp: '+s);
  const n=((Number(m[1]||0)*60+Number(m[2]))*60+Number(m[3]))*1000+Number(m[4]);
  if(!Number.isSafeInteger(n)||n>1e12)throw Error('Timestamp beyond trial range');
  return n;
}
function payload(raw){
  let voice=null;
  const v=/^<v ([^<>&\n]+)>/.exec(raw);
  if(v){
    voice=v[1].trim(); if(!voice)throw Error('Empty voice label');
    raw=raw.slice(v[0].length).replace(/<\/v>$/,'');
  }
  if(/[<>]/.test(raw))throw Error('Unsupported inline markup: use plain text or a single leading voice span');
  if(/&(?!amp;|lt;|gt;|nbsp;|lrm;|rlm;)/.test(raw))throw Error('Unsupported entity');
  return {voice,lines:raw.replace(/&(?:amp|lt|gt|nbsp|lrm|rlm);/g,m=>entity[m]).replace(/[\u200e\u200f]/g,'').split('\n')};
}
export function inspect(vtt,policy=house){
  for(const key of Object.keys(house)){
    if(!Number.isInteger(policy[key])||policy[key]<1||policy[key]>10000)throw Error('Invalid house limit: '+key);
  }
  if(Buffer.byteLength(vtt,'utf8')>1000000)throw Error('Trial supports up to 1 MB');
  const blocks=vtt.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/(?:\n[ \t]*)+$/,'').split(/\n[ \t]*\n(?:[ \t]*\n)*/);
  if(blocks.shift()!=='WEBVTT')throw Error('Expected a standalone WEBVTT header');
  const cues=[];
  for(const block of blocks){
    if(/^NOTE(?:[ \t\n]|$)/.test(block))continue;
    const a=block.split('\n');
    if(!a[0].includes('-->'))a.shift(); // cue identifier, not necessarily unique
    const t=/^(\S+)[ \t]+-->[ \t]+(\S+)(?:[ \t]+line:(-?\d+))?$/.exec(a.shift()||'');
    if(!t||!a.length)throw Error('Expected a cue and plain text; unsupported settings are not ignored');
    const startMs=ms(t[1]),endMs=ms(t[2]),lane=t[3]===undefined?null:Number(t[3]);
    if(lane!==null&&!Number.isSafeInteger(lane))throw Error('Line number out of range');
    if(endMs<=startMs)throw Error('Cue duration must be positive');
    const {voice,lines}=payload(a.join('\n')),lineGraphemes=lines.map(count);
    const graphemes=lineGraphemes.reduce((x,y)=>x+y,0),duration=endMs-startMs;
    const flags=[];
    if(graphemes*1000>policy.maxGps*duration)flags.push('READ_FAST');
    if(lineGraphemes.some(n=>n>policy.maxLine))flags.push('LONG_LINE');
    if(lines.length>policy.maxRows)flags.push('MANY_ROWS');
    cues.push({cue:cues.length+1,startMs,endMs,voice,lane,lineGraphemes,graphemes,
      gps:Number((graphemes*1000/duration).toFixed(2)),flags});
    if(cues.length>500)throw Error('Trial supports up to 500 cues');
  }
  const pairs=[];
  for(let i=0;i<cues.length;i++)for(const b of cues.slice(i+1)){
    const a=cues[i];
    if(a.lane===null||a.lane!==b.lane||!a.voice||!b.voice||a.voice===b.voice)continue;
    const startMs=Math.max(a.startMs,b.startMs),endMs=Math.min(a.endMs,b.endMs);
    if(endMs>startMs)pairs.push({type:'SHARED_SPEAKER_LANE',cues:[a.cue,b.cue],lane:a.lane,overlapMs:endMs-startMs});
  }
  return {policy:{...policy,kind:'illustrative house limits'},renderedWidthPx:null,
    layoutNote:'No font, viewport or renderer measurement. A shared requested lane is not a verified collision.',cues,pairs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv.length!==3)throw Error('Usage: node projection.mjs captions.vtt');
    process.stdout.write(JSON.stringify(inspect(fs.readFileSync(process.argv[2],'utf8')),null,2)+'\n');
  }catch(e){process.stderr.write(e.message+'\n');process.exitCode=2;}
}
