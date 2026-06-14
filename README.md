# Identicon (JavaScript)

A port of GitHub's identicon algorithm from forked (Rust) to JavaScript (Node.js). Ported using Raptor mini through VS Code Chat.

## Install

```bash
npm install
```

## CLI

```bash
echo -n 480938 | node cli.js > hubot.png
node cli.js < robots.txt > hubot.png
```

## Library

```javascript
const crypto = require('crypto');
const Identicon = require('./index.js');

const hash = crypto.createHash('md5').update('480938').digest();
const identicon = new Identicon(hash);
const png = identicon.image();
png.pack().pipe(require('fs').createWriteStream('hubot.png'));
```

## Test

```bash
npm test
```
