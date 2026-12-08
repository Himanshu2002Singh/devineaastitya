// Build list of image URLs: pick ~600w variant from srcset, fallback to src.
let all = [];
for (let i = 1; i <= 7; i++) all = all.concat(require('../db/wordpress-export/p' + i + '.json'));
const cats = require('../db/wordpress-export/cats.json');
const urls = new Set();
const pick = (img) => {
  const m = (img.srcset || '').split(',').map(s => s.trim().split(' ')).find(([u, w]) => /^(5|6|7)\d\dw$/.test(w || ''));
  return m ? m[0] : img.src;
};
all.forEach(p => p.images.forEach(img => urls.add(pick(img))));
cats.forEach(c => c.image && urls.add(c.image.src));
console.log([...urls].join('\n'));
