const html = require('fs').readFileSync('idea7 书客松/_archive/1001-goodnights-pitch-p1p3.html','utf8');
const slides = [...html.matchAll(/<section class="slide[^"]*" data-layout="(S\d+)"[^>]*data-slide-id="([^"]+)"/g)];
console.log('Slide count:', slides.length);
slides.forEach((m, i) => console.log('  ' + (i+1) + '. ' + m[1] + ' · ' + m[2]));
const notes = [...html.matchAll(/id:\s*'([^']+)',\s*title:\s*'([^']+)',\s*section:\s*'([^']+)',\s*minutes:\s*([\d.]+)/g)];
console.log('Speaker notes:', notes.length);
let totalMin = 0;
notes.forEach(m => { console.log('  - ' + m[1] + ' · ' + m[3] + ' · ' + m[2] + ' · ' + m[4] + 'min'); totalMin += parseFloat(m[4]); });
console.log('Total minutes:', totalMin.toFixed(2));
