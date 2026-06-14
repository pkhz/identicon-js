const crypto = require('crypto');
const { PNG } = require('pngjs');

class HSL {
  constructor(h, s, l) {
    this.h = h;
    this.s = s;
    this.l = l;
  }

  rgb() {
    const h = this.h / 360;
    const s = this.s / 100;
    const l = this.l / 100;

    let r, g, b;

    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }

    return [
      Math.round(r * 255),
      Math.round(g * 255),
      Math.round(b * 255)
    ];
  }
}

class Nibbler {
  constructor(source) {
    this.source = source;
    this.index = 0;
  }

  next() {
    if (this.index >= this.source.length * 2) return null;
    const byteIndex = Math.floor(this.index / 2);
    const nibbleIndex = this.index % 2;
    const nibble = (this.source[byteIndex] >> (4 * (1 - nibbleIndex))) & 0x0f;
    this.index++;
    return nibble;
  }
}

class Identicon {
  constructor(source) {
    this.source = Buffer.isBuffer(source) ? source : Buffer.from(source);
    this.size = 420;
  }

  static map(value, vmin, vmax, dmin, dmax) {
    return ((value - vmin) * (dmax - dmin)) / (vmax - vmin) + dmin;
  }

  foreground() {
    const h1 = (this.source[12] & 0x0f) << 8;
    const h2 = this.source[13];
    const h = h1 | h2;
    const s = this.source[14];
    const l = this.source[15];

    const hue = Identicon.map(h, 0, 4095, 0, 360);
    const sat = Identicon.map(s, 0, 255, 0, 20);
    const lum = Identicon.map(l, 0, 255, 0, 20);

    const hsl = new HSL(hue, 65 - sat, 75 - lum);
    return hsl.rgb();
  }

  pixels() {
    const nibbler = new Nibbler(this.source);
    const pixels = new Array(25).fill(false);

    for (let col = 2; col >= 0; col--) {
      for (let row = 0; row < 5; row++) {
        const ix = col + row * 5;
        const mirrorCol = 4 - col;
        const mirrorIx = mirrorCol + row * 5;
        const nibble = nibbler.next();
        const paint = (nibble % 2) === 0;
        pixels[ix] = paint;
        pixels[mirrorIx] = paint;
      }
    }

    return pixels;
  }

  image() {
    const pixelSize = 70;
    const spriteSize = 5;
    const margin = Math.floor(pixelSize / 2);

    const background = [240, 240, 240];
    const foreground = this.foreground();

    const png = new PNG({ width: this.size, height: this.size });

    // Fill background
    for (let i = 0; i < png.data.length; i += 4) {
      png.data[i] = background[0];
      png.data[i + 1] = background[1];
      png.data[i + 2] = background[2];
      png.data[i + 3] = 255;
    }

    const pixels = this.pixels();
    let pixelIndex = 0;

    for (let row = 0; row < spriteSize; row++) {
      for (let col = 0; col < spriteSize; col++) {
        const painted = pixels[pixelIndex];
        pixelIndex++;

        if (painted) {
          const x = col * pixelSize;
          const y = row * pixelSize;
          this.rect(png, x + margin, y + margin, x + pixelSize + margin, y + pixelSize + margin, foreground);
        }
      }
    }

    return png;
  }

  rect(png, x0, y0, x1, y1, color) {
    for (let x = x0; x < x1; x++) {
      for (let y = y0; y < y1; y++) {
        const idx = (png.width * y + x) << 2;
        png.data[idx] = color[0];
        png.data[idx + 1] = color[1];
        png.data[idx + 2] = color[2];
        png.data[idx + 3] = 255;
      }
    }
  }
}

module.exports = Identicon;
