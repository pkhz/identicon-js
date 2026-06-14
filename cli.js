const crypto = require('crypto');
const Identicon = require('./index.js');

function main() {

  // if only use node cli.js, no input
  if (process.stdin.isTTY) {
  console.error('Error: no input provided');
  process.exit(1);
 }

 //input from stdin from command line pipe into node cli.js, for example: echo "hello world" | node cli.js
 //input comes as chunks
  const input = process.stdin;
  
  //init data as empty buffer, and concat chunk to data when data event is emitted, then create hash and identicon when end event is emitted
  let data = Buffer.alloc(0);

  // listen for data event, and concat chunk to data
  input.on('data', (chunk) => {
    data = Buffer.concat([data, chunk]);
  });

  // listen for end event, and create hash and identicon
  input.on('end', () => {
    const hash = crypto.createHash('md5').update(data).digest();
    const identicon = new Identicon(hash);
    const png = identicon.image();
    png.pack().pipe(process.stdout);
  });

  input.on('error', (err) => {
    console.error(err.message);
    process.exit(1);
  });
}

main();
