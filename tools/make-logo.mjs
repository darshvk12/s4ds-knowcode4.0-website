// Redraws the KnowCode 4.0 logo (from the reveal video) as vector. Run: node tools/make-logo.mjs
import fs from 'fs';
const L = {
  K: [[[0,0],[68,0],[68,52],[118,0],[197,0],[197,22],[128,82],[192,150],[192,169],[126,169],[68,112],[68,169],[0,169]]],
  N: [[[0,0],[68,0],[118,72],[118,0],[185,0],[185,169],[120,169],[68,96],[68,169],[0,169]]],
  O: [[[14,0],[171,0],[185,14],[185,155],[171,169],[14,169],[0,155],[0,14]],[[68,50],[68,119],[117,119],[117,50]]],
  W: [[[0,0],[68,0],[68,118],[96,118],[96,46],[156,6],[156,118],[184,118],[184,0],[252,0],[252,155],[238,169],[152,169],[127,154],[102,169],[14,169],[0,155]]],
  C: [[[14,0],[188,0],[188,24],[118,76],[118,50],[68,50],[68,119],[185,119],[185,155],[171,169],[14,169],[0,155],[0,14]]],
  D: [[[0,0],[171,0],[185,14],[185,118],[124,169],[0,169]],[[68,50],[68,119],[117,119],[117,50]]],
  E: [[[14,0],[192,0],[192,22],[166,48],[68,48],[68,61],[166,61],[166,80],[140,106],[68,106],[68,120],[186,120],[186,143],[160,169],[14,169],[0,155],[0,14]]],
  4: [[[8,0],[72,0],[72,70],[96,70],[96,0],[160,0],[160,70],[180,70],[180,118],[160,118],[160,169],[96,169],[96,118],[12,118],[0,106]]],
  '.': [[[0,118],[62,118],[62,169],[0,169]]],
};
const X = [['K',40],['N',247],['O',455],['W',662],['C',948],['O',1157],['D',1367],['E',1572],['4',1850],['.',2034],['O',2122]];
const letters = X.map(([c,x]) => L[c].map(p => 'M'+p.map(([a,b]) => `${Math.round(x+a+(169-b)*.33)} ${268+b}`).join('L')+'Z').join('')).join('');
const px = (rows, s, cols) => rows.flatMap((r,y)=>[...r].map((c,x)=>cols[c]?`<path fill="${cols[c]}" d="M${x*s} ${y*s}h${s+1}v${s+1}h-${s+1}z"/>`:'')).join('');
const ghost = ['...rrrrr...','..rrrrrrr..','.rrrrrrrrr.','.rrrccrrcc.','rrrrckrrckr','rrrrccrrccr','rrrrrrrrrrr','rrrrrrrrrrr','rrrrrrrrrrr','rr.rrr.rrr.','r...r...r..'];
const inv = ['..y.....y..','...y...y...','..yyyyyyy..','.yykyyykyy.','yyyyyyyyyyy','y.yyyyyyy.y','y.y.....y.y','...yy.yy...'];
const C = {r:'#e01b22',c:'#fff0c4',k:'#12060c',y:'#f5c22e'};
const star=(x,y,r,f)=>`<path fill="${f}" d="M${x} ${y-r}Q${x+r*.16} ${y-r*.16} ${x+r} ${y}Q${x+r*.16} ${y+r*.16} ${x} ${y+r}Q${x-r*.16} ${y+r*.16} ${x-r} ${y}Q${x-r*.16} ${y-r*.16} ${x} ${y-r}Z"/>`;
let ext=''; for(let i=36;i>=2;i-=2) ext+=`<use href="#w" x="${i}" y="${Math.round(i*.95)}"/>`;
const six=[0,7,14,21,28,36].map(i=>`<use href="#w" x="${i}" y="${Math.round(i*.95)}"/>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2440 750" width="2440" height="750" role="img" aria-label="KnowCode 4.0"><defs><path id="w" fill-rule="evenodd" d="${letters}"/></defs>
<path fill="#f9b8a2" d="M238 276L1915 92L928 727Z"/><path fill="#cb2340" d="M350 306L1776 146L928 684Z"/>
<g fill="#fff0c4" stroke="#fff0c4" stroke-width="30" stroke-linejoin="round">${six}</g>
<g fill="#1d0712" stroke="#1d0712" stroke-width="20" stroke-linejoin="round">${six}</g>
<g fill="#cb2340">${ext}</g><g fill="#fff0c4" stroke="#1d0712" stroke-width="9" paint-order="stroke" stroke-linejoin="round"><use href="#w"/></g>
<g transform="translate(98 92) rotate(-4)">${px(ghost,15,C)}</g><g transform="translate(1925 62) rotate(9)">${px(inv,21,C)}</g>
${star(505,145,82,'#f5c22e')}${star(666,67,44,'#fff0c4')}${star(1797,580,82,'#f5c22e')}${star(1636,662,44,'#fff0c4')}</svg>`;
fs.writeFileSync('public/img/logo.svg', svg);
fs.writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -40 270 250"><rect x="-20" y="-40" width="270" height="250" fill="#cb2340"/>${px(inv,21,C)}</svg>`);
