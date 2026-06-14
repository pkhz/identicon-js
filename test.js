const fs = require('fs');
const crypto = require('crypto');
const Identicon = require('./index.js');

const hash = crypto.createHash('md5').update('480938').digest();
const identicon = new Identicon(hash);
const png = identicon.image();

const out = fs.createWriteStream('hubot.png');
png.pack().pipe(out);
out.on('finish', () => console.log('hubot.png written'));
