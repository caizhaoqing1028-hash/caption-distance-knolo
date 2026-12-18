import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {inspect} from './projection.mjs';
const header='WEBVTT\n\n';
const block=(s,e,text,lane='')=>s+' --> '+e+(lane?' line:'+lane:'')+'\n'+text;
const one=(s='a',e='00:01.000')=>inspect(header+block('00:00.000',e,s)).cues[0];
const lane=(s,e,name,l='2')=>block(s,e,'<v '+name+'>Hi</v>',l);
test('grapheme clusters, direction marks, CJK and hard breaks',()=>{
  assert.deepEqual(one('👩🏽‍🚀👨‍👩‍👧‍👦e\u0301🇨🇳\n&rlm;雨停了').lineGraphemes,[4,3]);
});
test('escaped glyphs decoded once and voice not counted',()=>assert.equal(one('<v Lin>&lt;v&gt;&amp;lt;</v>').graphemes,7));
test('exact GPS limit, one ms faster, one ms slower',()=>{
  assert(!one('a'.repeat(12)).flags.includes('READ_FAST'));
  assert(one('a'.repeat(12),'00:00.999').flags.includes('READ_FAST'));
  assert(!one('a'.repeat(12),'00:01.001').flags.includes('READ_FAST'));
});
test('one ms over threshold flagged even if display GPS rounds to the limit',()=>{
  const c=one('a'.repeat(120),'00:09.999');assert.equal(c.gps,12);assert(c.flags.includes('READ_FAST'));
});
test('line length exact and +1',()=>{
  assert(!one('雨'.repeat(24)).flags.includes('LONG_LINE'));
  assert(one('雨'.repeat(25)).flags.includes('LONG_LINE'));
});
test('line count exact and +1',()=>{
  assert(!one('a\nb').flags.includes('MANY_ROWS'));assert(one('a\nb\nc').flags.includes('MANY_ROWS'));
});
test('positive 1 ms intersection but not a touching endpoint',()=>{
  const first=lane('00:00.000','00:01.001','A');
  const report=inspect(header+[first,lane('00:01.000','00:02.000','B'),lane('00:02.000','00:03.000','C')].join('\n\n'));
  assert.deepEqual(report.pairs,[{type:'SHARED_SPEAKER_LANE',cues:[1,2],lane:2,overlapMs:1}]);
});
test('auto, different requested line, unknown speaker or same speaker are not proven conflicts',()=>{
  const b=[lane('00:00.000','00:03.000','A'),lane('00:00.000','00:03.000','B',''),
    lane('00:00.000','00:03.000','C','1'),lane('00:00.000','00:03.000','A'),block('00:00.000','00:03.000','x','2')];
  assert.deepEqual(inspect(header+b.join('\n\n')).pairs,[]);
});
test('strict invalid times, durations, settings and tags rejected',()=>{
  for(const s of [block('00:00.001','00:00.001','X'),block('00:00.100','00:00.001','X'),block('00:60.000','00:61.000','X'),
  block('00:00.000','00:02.000','<ruby>X</ruby>'),block('00:00.000','00:01.000 position:10%','X')])assert.throws(()=>inspect(header+s));
});
test('file uses BOM, CRLF, identifiers and comments',()=>{
  const r=inspect('\uFEFFWEBVTT\r\n\r\nNOTE skip me\r\n\r\nid\r\n01:00:00.000 --> 01:00:00.001 line:-1\r\nx');
  assert.equal(r.cues[0].startMs,3600000);assert.equal(r.cues[0].lane,-1);
});
test('CLI original sample, expected flags per cue and interval',()=>{
  const p=spawnSync(process.execPath,['projection.mjs','gallery.vtt'],{encoding:'utf8'});assert.equal(p.status,0);
  const r=JSON.parse(p.stdout);assert.deepEqual(r.cues.map(c=>c.flags),[[],['READ_FAST','LONG_LINE'],['MANY_ROWS'],[]]);
  assert.equal(r.cues[3].graphemes,5);assert.equal(r.pairs[0].overlapMs,100);assert.equal(r.pairs.length,1);
  assert.equal(r.renderedWidthPx,null);
});
test('CLI no args reports failure rather than writing a report',()=>{
  const x=spawnSync(process.execPath,['projection.mjs'],{encoding:'utf8'});assert.equal(x.status,2);assert.equal(x.stdout,'');
});
test('final hard-line trailing spaces count like intermediate spaces',()=>assert.equal(one('a  ').graphemes,3));
