/* MaxiCart — 10 Playable Pets & Procedural 16-Bit Pixel-Art Sprite Bank */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  // Stat ratings 1..5 for UI; mapped cleanly to physics multipliers in engine.js
  var CHARACTERS = [
    {
      id: 'maxi',
      name: 'Maxi',
      breed: 'White Husky / Pyrenees Mix',
      weightClass: 'Balanced',
      quirk: 'Blue right eye, brown left eye & lucky yellow kart!',
      species: 'dog',
      voice: { type: 'bark', pitch: 310, pitchEnd: 210, dur: 0.14 },
      kartColor: '#f5c518',
      kartTrim: '#b37d00',
      accentColor: '#ffe869',
      collarColor: '#d9b516',
      coat: '#f5f0e1',
      coatShade: '#ddd3ba',
      earColor: '#d8b17e',
      stats: { speed: 4, accel: 3, handling: 4, weight: 3 }
    },
    {
      id: 'tito',
      name: 'Tito',
      breed: 'White Husky / Pyrenees Mix',
      weightClass: 'Balanced',
      quirk: "Maxi's brother with a big grin & bold blue kart!",
      species: 'dog',
      voice: { type: 'bark', pitch: 270, pitchEnd: 185, dur: 0.16 },
      kartColor: '#2979ff',
      kartTrim: '#144499',
      accentColor: '#75b5ff',
      collarColor: '#2567d4',
      coat: '#f5f1e4',
      coatShade: '#dcd3bc',
      earColor: '#d9b280',
      stats: { speed: 4, accel: 3, handling: 3, weight: 4 }
    },
    {
      id: 'lexi',
      name: 'Lexi',
      breed: 'Golden Retriever',
      weightClass: 'Balanced',
      quirk: 'Golden fluff & royal purple racer!',
      species: 'dog',
      voice: { type: 'bark', pitch: 340, pitchEnd: 240, dur: 0.14 },
      kartColor: '#9146e0',
      kartTrim: '#541e91',
      accentColor: '#d09eff',
      collarColor: '#7b2cbf',
      coat: '#d89b44',
      coatShade: '#b37828',
      earColor: '#bf802d',
      stats: { speed: 3, accel: 4, handling: 4, weight: 3 }
    },
    {
      id: 'ditto',
      name: 'Ditto',
      breed: 'White & Chestnut Hound Mix',
      weightClass: 'Balanced',
      quirk: 'Sweet patched face & blazing orange speedster!',
      species: 'dog',
      voice: { type: 'bark', pitch: 295, pitchEnd: 205, dur: 0.15 },
      kartColor: '#f06622',
      kartTrim: '#a63908',
      accentColor: '#ffa166',
      collarColor: '#20242b',
      coat: '#f6f5f0',
      coatShade: '#dad7cd',
      earColor: '#a65822',
      stats: { speed: 3, accel: 4, handling: 3, weight: 4 }
    },
    {
      id: 'bruno',
      name: 'Bruno',
      breed: 'Fluffy Blonde Terrier',
      weightClass: 'Light',
      quirk: 'Grey plaid bandana, pink tongue out & zippy drift!',
      species: 'dog',
      voice: { type: 'yap', pitch: 540, pitchEnd: 390, dur: 0.11 },
      kartColor: '#1fc495',
      kartTrim: '#0e7356',
      accentColor: '#7ef2ce',
      collarColor: '#727b87',
      coat: '#e8cfa4',
      coatShade: '#c9a671',
      earColor: '#d1ad79',
      stats: { speed: 3, accel: 5, handling: 5, weight: 1 }
    },
    {
      id: 'frank',
      name: 'Frank',
      breed: 'Fawn Pug',
      weightClass: 'Light',
      quirk: 'Races in his #00 jersey & gold chain!',
      species: 'dog',
      voice: { type: 'snort', pitch: 420, pitchEnd: 290, dur: 0.13 },
      kartColor: '#1f3b70',
      kartTrim: '#d62839',
      accentColor: '#f2c94c',
      collarColor: '#f2c94c',
      coat: '#e3d2b6',
      coatShade: '#c4af8d',
      earColor: '#242429',
      stats: { speed: 3, accel: 5, handling: 4, weight: 2 }
    },
    {
      id: 'charlie',
      name: 'Charlie',
      breed: 'German Shepherd',
      weightClass: 'Heavy',
      quirk: 'Tall pointed ears & relentless top speed!',
      species: 'dog',
      voice: { type: 'woof', pitch: 210, pitchEnd: 135, dur: 0.18 },
      kartColor: '#2d8a52',
      kartTrim: '#175230',
      accentColor: '#7ee0a0',
      collarColor: '#a8332a',
      coat: '#cf8b3c',
      coatShade: '#26211d',
      earColor: '#26211d',
      stats: { speed: 5, accel: 2, handling: 3, weight: 5 }
    },
    {
      id: 'winston',
      name: 'Winston',
      breed: 'Gray Great Dane',
      weightClass: 'Heavy',
      quirk: 'Gentle giant powerhouse with unstoppable momentum!',
      species: 'dog',
      voice: { type: 'woof', pitch: 165, pitchEnd: 105, dur: 0.21 },
      kartColor: '#b8642d',
      kartTrim: '#693412',
      accentColor: '#f0c46c',
      collarColor: '#363b47',
      coat: '#8b94a0',
      coatShade: '#626a75',
      earColor: '#565e69',
      stats: { speed: 5, accel: 2, handling: 2, weight: 5 }
    },
    {
      id: 'lucy',
      name: 'Lucy',
      breed: 'Black Wiry Terrier Mix',
      weightClass: 'Balanced',
      quirk: 'Twin red polka-dot ear bows & fiery cherry kart!',
      species: 'dog',
      voice: { type: 'bark', pitch: 380, pitchEnd: 270, dur: 0.13 },
      kartColor: '#e63946',
      kartTrim: '#911923',
      accentColor: '#ffffff',
      collarColor: '#e63946',
      coat: '#26282e',
      coatShade: '#3d404a',
      earColor: '#1e2026',
      stats: { speed: 3, accel: 4, handling: 4, weight: 3 }
    },
    {
      id: 'bella',
      name: 'Bella',
      breed: 'Black Short-Hair Cat',
      weightClass: 'Light',
      quirk: 'Luminous yellow-green eyes & razor-sharp cat reflexes!',
      species: 'cat',
      voice: { type: 'meow', pitch: 620, pitchEnd: 480, dur: 0.22 },
      kartColor: '#4c1d7a',
      kartTrim: '#b8f230',
      accentColor: '#d9f067',
      collarColor: '#b8f230',
      coat: '#1a1b22',
      coatShade: '#323542',
      earColor: '#1a1b22',
      stats: { speed: 3, accel: 5, handling: 5, weight: 1 }
    }
  ];

  // Pixel drawing helper bound to an offscreen canvas
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx: ctx };
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function dot(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
  }

  // Draw expressive 32x32 front-facing pixel portrait for each specific pet
  function drawPetPortrait(c) {
    var g = makeCanvas(32, 32);
    var ctx = g.ctx;

    // Background badge tinted by signature color
    px(ctx, 0, 0, 32, 32, '#141a30');
    px(ctx, 1, 1, 30, 30, c.kartTrim);
    px(ctx, 2, 2, 28, 28, '#1b2442');
    // Subtle corner stripes of kart color
    px(ctx, 2, 2, 6, 2, c.kartColor);
    px(ctx, 24, 2, 6, 2, c.kartColor);
    px(ctx, 2, 28, 28, 2, c.kartColor);

    // Shoulders / neck
    px(ctx, 9, 23, 14, 7, c.coatShade);
    px(ctx, 10, 23, 12, 6, c.coat);

    if (c.id === 'maxi' || c.id === 'tito') {
      // Creamy white husky/Pyrenees brothers
      // Floppy warm tan ears
      px(ctx, 4, 8, 5, 8, c.earColor);
      px(ctx, 5, 7, 4, 3, c.earColor);
      px(ctx, 4, 15, 2, 2, '#b89060');
      px(ctx, 23, 8, 5, 8, c.earColor);
      px(ctx, 23, 7, 4, 3, c.earColor);
      px(ctx, 26, 15, 2, 2, '#b89060');
      // Head
      px(ctx, 8, 7, 16, 16, c.coatShade);
      px(ctx, 9, 6, 14, 16, c.coat);
      px(ctx, 10, 8, 12, 13, '#faf7ec');
      // Fluffy cheek tufts
      px(ctx, 7, 13, 2, 6, c.coat);
      px(ctx, 23, 13, 2, 6, c.coat);
      // Muzzle
      px(ctx, 11, 15, 10, 7, '#eee7d3');
      px(ctx, 12, 16, 8, 5, '#faf7ec');
      // Eyes!
      if (c.id === 'maxi') {
        // Maxi's RIGHT eye (viewer's LEFT) is ICE BLUE; LEFT eye (viewer's RIGHT) is BROWN
        px(ctx, 11, 12, 3, 3, '#1e2430');
        px(ctx, 11, 12, 2, 2, '#4fd0ff');
        dot(ctx, 11, 12, '#ffffff');
        dot(ctx, 12, 13, '#0b1824');

        px(ctx, 18, 12, 3, 3, '#1e1610');
        px(ctx, 18, 12, 2, 2, '#70401d');
        dot(ctx, 18, 12, '#ffffff');
        dot(ctx, 19, 13, '#1a0e06');
      } else {
        // Tito: both warm amber-brown eyes + big happy grin!
        px(ctx, 11, 12, 3, 3, '#2b180b');
        px(ctx, 11, 12, 2, 2, '#995c24');
        dot(ctx, 11, 12, '#ffffff');
        px(ctx, 18, 12, 3, 3, '#2b180b');
        px(ctx, 18, 12, 2, 2, '#995c24');
        dot(ctx, 18, 12, '#ffffff');
      }
      // Nose
      px(ctx, 14, 16, 4, 3, '#543535');
      px(ctx, 15, 16, 2, 1, '#7d5454');
      // Mouth
      if (c.id === 'tito') {
        // Tito's signature goofy happy smile
        px(ctx, 12, 20, 8, 2, '#2d1c1c');
        px(ctx, 13, 20, 6, 1, '#ffffff');
        px(ctx, 15, 21, 2, 1, '#ff7b93');
      } else {
        px(ctx, 13, 20, 6, 1, '#543535');
        dot(ctx, 15, 19, '#543535');
      }
      // Collar (Yellow for Maxi, Blue for Tito)
      px(ctx, 10, 23, 12, 3, c.collarColor);
      px(ctx, 15, 25, 2, 2, '#d8dde6');
    } else if (c.id === 'lexi') {
      // Golden Retriever with purple collar
      // Long wavy golden ears
      px(ctx, 4, 8, 5, 12, '#b87624');
      px(ctx, 5, 9, 3, 10, '#cf8e38');
      px(ctx, 23, 8, 5, 12, '#b87624');
      px(ctx, 24, 9, 3, 10, '#cf8e38');
      // Head
      px(ctx, 8, 6, 16, 17, '#c78532');
      px(ctx, 9, 7, 14, 15, '#de9f49');
      px(ctx, 11, 8, 10, 5, '#edb868');
      // Cream chest fluff
      px(ctx, 11, 25, 10, 4, '#f3d9a4');
      // Muzzle
      px(ctx, 11, 15, 10, 7, '#e6b260');
      px(ctx, 12, 16, 8, 5, '#f0c87d');
      // Sweet dark eyes
      px(ctx, 11, 12, 3, 3, '#1f140c');
      dot(ctx, 11, 12, '#ffffff');
      px(ctx, 18, 12, 3, 3, '#1f140c');
      dot(ctx, 18, 12, '#ffffff');
      // Nose & warm smile
      px(ctx, 14, 16, 4, 3, '#2b201c');
      px(ctx, 15, 16, 2, 1, '#4f3e38');
      px(ctx, 13, 20, 6, 1, '#3b241c');
      px(ctx, 15, 21, 2, 1, '#ff7d99');
      // Purple collar
      px(ctx, 9, 23, 14, 3, '#8b35db');
      px(ctx, 15, 25, 2, 2, '#ffd54f');
    } else if (c.id === 'ditto') {
      // White dog with big chestnut patches around eyes & white forehead blaze
      // Floppy brown ears
      px(ctx, 4, 8, 5, 10, '#783c12');
      px(ctx, 5, 9, 3, 8, '#a65822');
      px(ctx, 23, 8, 5, 10, '#783c12');
      px(ctx, 24, 9, 3, 8, '#a65822');
      // Base white head
      px(ctx, 8, 7, 16, 16, '#e2dfd7');
      px(ctx, 9, 6, 14, 16, '#f8f7f2');
      // Left & right chestnut patches leaving a crisp white blaze in center
      px(ctx, 8, 7, 6, 9, '#a65822');
      px(ctx, 9, 8, 5, 7, '#bd6b2d');
      px(ctx, 18, 7, 6, 9, '#a65822');
      px(ctx, 18, 8, 5, 7, '#bd6b2d');
      // White blaze down center
      px(ctx, 14, 6, 4, 11, '#ffffff');
      // Broad white muzzle
      px(ctx, 10, 15, 12, 7, '#ffffff');
      // Cute pink smudge above black nose
      px(ctx, 14, 15, 4, 1, '#f0b2bc');
      px(ctx, 14, 16, 4, 3, '#17191f');
      px(ctx, 15, 16, 2, 1, '#3d414d');
      // Expressive dark brown eyes
      px(ctx, 11, 11, 3, 3, '#17110d');
      dot(ctx, 11, 11, '#ffffff');
      px(ctx, 18, 11, 3, 3, '#17110d');
      dot(ctx, 18, 11, '#ffffff');
      // Mouth
      px(ctx, 13, 20, 6, 1, '#2a2224');
      // Black collar
      px(ctx, 9, 23, 14, 3, '#1d2028');
      px(ctx, 15, 25, 2, 2, '#c0c8d8');
    } else if (c.id === 'bruno') {
      // Fluffy blonde terrier with grey plaid bandana & pink tongue
      // Big fluffy shaggy head silhouette
      px(ctx, 5, 7, 22, 15, '#c7a26d');
      px(ctx, 6, 6, 20, 15, '#e6cba0');
      px(ctx, 8, 5, 16, 15, '#f2dfb8');
      // Shaggy tuft edges
      px(ctx, 4, 10, 2, 9, '#d6b480');
      px(ctx, 26, 10, 2, 9, '#d6b480');
      px(ctx, 7, 20, 18, 3, '#d9ba89');
      // Darker snout fluff
      px(ctx, 11, 14, 10, 6, '#d9b784');
      px(ctx, 12, 15, 8, 4, '#ebd3aa');
      // Cute button eyes peeking through hair
      px(ctx, 10, 11, 3, 3, '#141418');
      dot(ctx, 10, 11, '#ffffff');
      px(ctx, 19, 11, 3, 3, '#141418');
      dot(ctx, 19, 11, '#ffffff');
      // Little black nose
      px(ctx, 14, 15, 4, 2, '#18181c');
      // Signature pink tongue sticking out!
      px(ctx, 13, 18, 6, 2, '#3a1a22');
      px(ctx, 14, 18, 4, 4, '#ff698e');
      px(ctx, 15, 19, 2, 2, '#ff94ae');
      // Grey plaid bandana
      px(ctx, 9, 23, 14, 4, '#6d7582');
      px(ctx, 11, 27, 10, 2, '#6d7582');
      px(ctx, 13, 29, 6, 1, '#585f6b');
      // Plaid crosshatch
      px(ctx, 10, 24, 12, 1, '#9ca5b3');
      px(ctx, 12, 23, 1, 5, '#4c535e');
      px(ctx, 16, 23, 1, 6, '#ffffff');
      px(ctx, 20, 23, 1, 4, '#4c535e');
    } else if (c.id === 'frank') {
      // Classic Fawn Pug with dark mask, gold chain & #00 jersey!
      // Dark velvety pug ears
      px(ctx, 5, 8, 5, 7, '#1d1d22');
      px(ctx, 6, 9, 3, 5, '#2f3038');
      px(ctx, 22, 8, 5, 7, '#1d1d22');
      px(ctx, 23, 9, 3, 5, '#2f3038');
      // Round fawn pug head
      px(ctx, 8, 7, 16, 15, '#c7b290');
      px(ctx, 9, 6, 14, 15, '#e3d2b6');
      // Cute pug forehead wrinkles
      px(ctx, 13, 8, 6, 1, '#a69170');
      px(ctx, 12, 10, 8, 1, '#9c8666');
      // Iconic black muzzle mask
      px(ctx, 11, 14, 10, 7, '#222228');
      px(ctx, 12, 15, 8, 5, '#343540');
      px(ctx, 14, 15, 4, 3, '#141418');
      // Huge expressive dark pug eyes
      px(ctx, 9, 12, 4, 4, '#141418');
      dot(ctx, 10, 12, '#ffffff');
      px(ctx, 19, 12, 4, 4, '#141418');
      dot(ctx, 20, 12, '#ffffff');
      // Dark #00 jersey + shiny gold chain
      px(ctx, 8, 23, 16, 7, '#1a2f59');
      px(ctx, 9, 24, 14, 5, '#223d73');
      // Crimson jersey trim
      px(ctx, 8, 23, 16, 1, '#d62839');
      // Gold chain links across neck
      px(ctx, 10, 23, 12, 2, '#f2c94c');
      dot(ctx, 12, 23, '#fff3b0');
      dot(ctx, 16, 24, '#fff3b0');
      dot(ctx, 20, 23, '#fff3b0');
      // Tiny white "00" hint on jersey
      px(ctx, 12, 26, 3, 3, '#ffffff');
      dot(ctx, 13, 27, '#1a2f59');
      px(ctx, 17, 26, 3, 3, '#ffffff');
      dot(ctx, 18, 27, '#1a2f59');
    } else if (c.id === 'charlie') {
      // German Shepherd: tall pointed ears, black & tan markings
      // Tall pointed ears
      px(ctx, 6, 2, 5, 9, '#231e1b');
      px(ctx, 7, 3, 3, 7, '#382f2a');
      px(ctx, 8, 5, 2, 5, '#c48347');
      px(ctx, 21, 2, 5, 9, '#231e1b');
      px(ctx, 22, 3, 3, 7, '#382f2a');
      px(ctx, 22, 5, 2, 5, '#c48347');
      // Head
      px(ctx, 8, 8, 16, 15, '#b8762c');
      px(ctx, 9, 9, 14, 13, '#d4903f');
      // Black cap / forehead saddle
      px(ctx, 10, 8, 12, 4, '#241f1c');
      px(ctx, 13, 11, 6, 3, '#241f1c');
      // Dark shepherd muzzle mask
      px(ctx, 11, 15, 10, 7, '#29231f');
      px(ctx, 12, 16, 8, 5, '#3b322c');
      // Focused amber-brown eyes
      px(ctx, 11, 12, 3, 3, '#17110d');
      dot(ctx, 11, 12, '#ffffff');
      px(ctx, 18, 12, 3, 3, '#17110d');
      dot(ctx, 18, 12, '#ffffff');
      // Nose
      px(ctx, 14, 16, 4, 3, '#121010');
      px(ctx, 14, 20, 4, 1, '#ff7b93');
      // Red/green tactical collar
      px(ctx, 9, 23, 14, 3, '#2d8a52');
      px(ctx, 15, 24, 2, 2, '#ffd54f');
    } else if (c.id === 'winston') {
      // Noble Gray Great Dane
      // Tall high-set Dane ears
      px(ctx, 6, 3, 4, 9, '#565e69');
      px(ctx, 7, 4, 2, 7, '#707987');
      px(ctx, 22, 3, 4, 9, '#565e69');
      px(ctx, 23, 4, 2, 7, '#707987');
      // Long stately Great Dane head
      px(ctx, 8, 7, 16, 16, '#69727f');
      px(ctx, 9, 7, 14, 15, '#8b94a0');
      px(ctx, 11, 8, 10, 6, '#a5aeb8');
      // Deep square Dane muzzle (slightly darker slate gray)
      px(ctx, 10, 14, 12, 9, '#5c6470');
      px(ctx, 11, 15, 10, 7, '#6e7785');
      // Gentle soulful eyes
      px(ctx, 11, 11, 3, 3, '#151820');
      dot(ctx, 11, 11, '#ffffff');
      px(ctx, 18, 11, 3, 3, '#151820');
      dot(ctx, 18, 11, '#ffffff');
      // Big noble nose & jowls
      px(ctx, 13, 16, 6, 3, '#22252b');
      px(ctx, 14, 16, 3, 1, '#3d424d');
      px(ctx, 12, 20, 8, 1, '#313640');
      // Collar with gold buckle
      px(ctx, 9, 23, 14, 3, '#363b47');
      px(ctx, 14, 23, 4, 3, '#f0c46c');
    } else if (c.id === 'lucy') {
      // Scruffy black wiry terrier with twin RED POLKA-DOT BOWS!
      // Shaggy black ears
      px(ctx, 4, 8, 5, 9, '#191b20');
      px(ctx, 23, 8, 5, 9, '#191b20');
      // Shaggy wiry black head
      px(ctx, 7, 7, 18, 16, '#1f2128');
      px(ctx, 8, 6, 16, 16, '#2b2e38');
      // Wiry fur highlights
      px(ctx, 6, 12, 2, 6, '#393d4a');
      px(ctx, 24, 12, 2, 6, '#393d4a');
      px(ctx, 10, 7, 12, 2, '#3d4250');
      // Slightly frosty beard/muzzle
      px(ctx, 11, 16, 10, 6, '#3b3f4a');
      px(ctx, 12, 17, 8, 4, '#545966');
      // Bright sparkling dark eyes
      px(ctx, 10, 12, 3, 3, '#0b0c10');
      dot(ctx, 10, 12, '#ffffff');
      dot(ctx, 12, 13, '#8aa0c8');
      px(ctx, 19, 12, 3, 3, '#0b0c10');
      dot(ctx, 19, 12, '#ffffff');
      dot(ctx, 21, 13, '#8aa0c8');
      // Nose
      px(ctx, 14, 16, 4, 2, '#111217');
      px(ctx, 14, 19, 4, 1, '#ff7a92');
      // SIGNATURE RED POLKA-DOT EAR BOWS!
      // Left bow
      px(ctx, 5, 5, 5, 4, '#e62236');
      dot(ctx, 6, 6, '#ffffff');
      dot(ctx, 8, 7, '#ffffff');
      px(ctx, 7, 6, 1, 2, '#9e0e1d');
      // Right bow
      px(ctx, 22, 5, 5, 4, '#e62236');
      dot(ctx, 23, 6, '#ffffff');
      dot(ctx, 25, 7, '#ffffff');
      px(ctx, 24, 6, 1, 2, '#9e0e1d');
      // Red collar
      px(ctx, 9, 23, 14, 3, '#e63946');
      px(ctx, 15, 25, 2, 2, '#ffd54f');
    } else if (c.id === 'bella') {
      // Sleek black short-haired cat with glowing yellow-green eyes & tiny white chest tuft
      // Sharp pointed cat ears
      px(ctx, 6, 3, 5, 8, '#14151b');
      px(ctx, 7, 4, 3, 6, '#262833');
      px(ctx, 8, 6, 2, 3, '#6d707d'); // subtle inner ear hair tuft
      px(ctx, 21, 3, 5, 8, '#14151b');
      px(ctx, 22, 4, 3, 6, '#262833');
      px(ctx, 22, 6, 2, 3, '#6d707d');
      // Sleek round cat head
      px(ctx, 7, 8, 18, 14, '#14151b');
      px(ctx, 8, 7, 16, 14, '#20222c');
      px(ctx, 10, 8, 12, 4, '#2d303d'); // glossy sheen
      // Luminous yellow-green cat eyes with vertical slit pupils!
      px(ctx, 10, 12, 4, 3, '#d9f263');
      px(ctx, 11, 12, 1, 3, '#0b0c10');
      dot(ctx, 10, 12, '#ffffff');
      px(ctx, 18, 12, 4, 3, '#d9f263');
      px(ctx, 20, 12, 1, 3, '#0b0c10');
      dot(ctx, 18, 12, '#ffffff');
      // Cat nose & cute "w" mouth
      px(ctx, 15, 16, 2, 2, '#3a3d4a');
      px(ctx, 13, 18, 6, 1, '#4c5061');
      // Crisp cat whiskers
      px(ctx, 4, 15, 4, 1, '#8c92a6');
      px(ctx, 4, 17, 4, 1, '#8c92a6');
      px(ctx, 24, 15, 4, 1, '#8c92a6');
      px(ctx, 24, 17, 4, 1, '#8c92a6');
      // Tiny signature white chest tuft!
      px(ctx, 14, 24, 4, 4, '#eef1f7');
      px(ctx, 15, 23, 2, 6, '#ffffff');
      // Neon lime cat collar
      px(ctx, 10, 22, 12, 2, '#b8f230');
    }

    return g.canvas;
  }

  // Draw a 36x36 kart + pet sprite from angle index 0..7
  // dir: 0=back, 1=back-right, 2=right, 3=front-right, 4=front, 5=front-left, 6=left, 7=back-left
  function drawKartSprite(c, dir, frame) {
    var g = makeCanvas(36, 36);
    var ctx = g.ctx;
    var bob = frame % 2;

    // Mirror left-facing angles (5,6,7) by flipping right-facing (3,2,1)
    if (dir >= 5) {
      var mirrored = drawKartSprite(c, 8 - dir, frame);
      ctx.save();
      ctx.translate(36, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(mirrored, 0, 0);
      ctx.restore();
      return g.canvas;
    }

    // Ground shadow
    px(ctx, 5, 31, 26, 4, 'rgba(0,0,0,0.42)');
    px(ctx, 8, 30, 20, 5, 'rgba(0,0,0,0.32)');

    var yOff = bob;

    // --- KART CHASSIS & WHEELS BY ANGLE (0=Back, 1=Back-Right, 2=Right, 3=Front-Right, 4=Front) ---
    if (dir === 0) {
      // BACK VIEW (most common for player kart!)
      // Rear big tires
      px(ctx, 4, 22 + yOff, 6, 10, '#181a20');
      px(ctx, 5, 23 + yOff, 4, 8, '#2d313d');
      px(ctx, 5, 24 + ((frame + 1) % 2), 4, 2, '#494f61');
      px(ctx, 26, 22 + yOff, 6, 10, '#181a20');
      px(ctx, 27, 23 + yOff, 4, 8, '#2d313d');
      px(ctx, 27, 24 + (frame % 2), 4, 2, '#494f61');

      // Exhaust pipes
      px(ctx, 10, 22 + yOff, 3, 5, '#7e889c');
      px(ctx, 11, 23 + yOff, 1, 3, '#222630');
      px(ctx, 23, 22 + yOff, 3, 5, '#7e889c');
      px(ctx, 24, 23 + yOff, 1, 3, '#222630');

      // Main rear body
      px(ctx, 8, 20 + yOff, 20, 10, c.kartTrim);
      px(ctx, 9, 19 + yOff, 18, 9, c.kartColor);
      px(ctx, 11, 20 + yOff, 14, 3, c.accentColor);
      // Rear bumper & tail lights
      px(ctx, 9, 27 + yOff, 18, 3, '#2a2e38');
      px(ctx, 10, 27 + yOff, 3, 2, '#ff3b3b');
      px(ctx, 23, 27 + yOff, 3, 2, '#ff3b3b');
      // Center racing stripe / badge
      px(ctx, 16, 20 + yOff, 4, 7, c.kartTrim);
      px(ctx, 17, 21 + yOff, 2, 5, '#ffffff');
    } else if (dir === 1) {
      // BACK-RIGHT 3/4 VIEW (drifting/turning right)
      // Left rear wheel + right rear wheel + front-right wheel peeking
      px(ctx, 4, 23 + yOff, 6, 9, '#181a20');
      px(ctx, 5, 24 + yOff, 4, 7, '#2d313d');
      px(ctx, 24, 22 + yOff, 6, 9, '#181a20');
      px(ctx, 25, 23 + yOff, 4, 7, '#2d313d');
      px(ctx, 27, 19 + yOff, 4, 6, '#1c1f26');
      // Angled body
      px(ctx, 7, 20 + yOff, 21, 9, c.kartTrim);
      px(ctx, 8, 19 + yOff, 19, 8, c.kartColor);
      px(ctx, 11, 20 + yOff, 14, 3, c.accentColor);
      px(ctx, 8, 26 + yOff, 16, 3, '#2a2e38');
      px(ctx, 9, 26 + yOff, 3, 2, '#ff3b3b');
      // Exhaust
      px(ctx, 9, 21 + yOff, 3, 4, '#8d97ad');
    } else if (dir === 2) {
      // SIDE PROFILE (facing right)
      // Body
      px(ctx, 5, 20 + yOff, 26, 8, c.kartTrim);
      px(ctx, 6, 19 + yOff, 24, 7, c.kartColor);
      px(ctx, 22, 21 + yOff, 9, 5, c.kartColor); // nose cone
      px(ctx, 8, 20 + yOff, 16, 2, c.accentColor);
      // Rear & front wheels
      px(ctx, 6, 23 + yOff, 7, 8, '#16181e');
      px(ctx, 8, 25 + yOff, 3, 4, '#aab4c8');
      px(ctx, 23, 24 + yOff, 6, 7, '#16181e');
      px(ctx, 25, 26 + yOff, 2, 3, '#aab4c8');
      // Steering wheel
      px(ctx, 20, 15 + yOff, 2, 5, '#2a2e38');
    } else if (dir === 3) {
      // FRONT-RIGHT 3/4 VIEW
      px(ctx, 5, 22 + yOff, 6, 9, '#181a20');
      px(ctx, 25, 23 + yOff, 6, 9, '#181a20');
      px(ctx, 7, 20 + yOff, 22, 9, c.kartTrim);
      px(ctx, 8, 19 + yOff, 20, 8, c.kartColor);
      px(ctx, 12, 21 + yOff, 14, 5, c.accentColor);
      // Headlights
      px(ctx, 10, 23 + yOff, 3, 2, '#fff5a8');
      px(ctx, 24, 23 + yOff, 3, 2, '#fff5a8');
    } else {
      // FRONT VIEW (dir === 4)
      px(ctx, 4, 23 + yOff, 6, 9, '#181a20');
      px(ctx, 5, 24 + yOff, 4, 7, '#2d313d');
      px(ctx, 26, 23 + yOff, 6, 9, '#181a20');
      px(ctx, 27, 24 + yOff, 4, 7, '#2d313d');
      px(ctx, 8, 20 + yOff, 20, 9, c.kartTrim);
      px(ctx, 9, 19 + yOff, 18, 8, c.kartColor);
      px(ctx, 13, 20 + yOff, 10, 6, c.accentColor);
      // Front bumper & headlights
      px(ctx, 9, 27 + yOff, 18, 2, '#2a2e38');
      px(ctx, 10, 22 + yOff, 3, 2, '#fff6b0');
      px(ctx, 23, 22 + yOff, 3, 2, '#fff6b0');
    }

    // --- PET DRIVER SITTING IN KART ---
    var hx = dir === 1 ? 12 : (dir === 2 ? 11 : (dir === 3 ? 13 : 11));
    var hy = 5 + yOff;

    // Driver torso / collar / jersey
    px(ctx, hx + 2, hy + 11, 10, 5, c.id === 'frank' ? '#1a2f59' : c.coatShade);
    if (c.id === 'frank' && (dir === 0 || dir === 1)) {
      // Frank's iconic #00 on back of jersey!
      px(ctx, hx + 3, hy + 12, 3, 3, '#ffffff');
      dot(ctx, hx + 4, hy + 13, '#1a2f59');
      px(ctx, hx + 7, hy + 12, 3, 3, '#ffffff');
      dot(ctx, hx + 8, hy + 13, '#1a2f59');
    } else {
      px(ctx, hx + 2, hy + 11, 10, 2, c.collarColor);
    }

    // Tail peeking out behind for back/side views
    if (dir <= 2) {
      var tx = dir === 2 ? hx - 2 : hx + 5;
      var ty = dir === 2 ? hy + 12 : hy + 13;
      if (c.id === 'frank') {
        // Curly pug tail
        px(ctx, tx, ty - 1, 4, 4, '#e3d2b6');
        dot(ctx, tx + 1, ty, '#b8a280');
      } else if (c.id === 'bella') {
        // Curled sleek black cat tail
        px(ctx, tx, ty - 2, 2, 5, '#14151b');
        px(ctx, tx + 1, ty - 3, 2, 2, '#2a2d3a');
      } else if (c.id === 'lexi' || c.id === 'maxi' || c.id === 'tito') {
        // Fluffy wagging tail
        px(ctx, tx - 1 + bob, ty - 1, 5, 4, c.coat);
      }
    }

    // Driver Head
    var headW = c.id === 'bruno' ? 14 : 12;
    var headH = c.id === 'winston' ? 12 : 11;
    var hOff = c.id === 'bruno' ? -1 : 0;

    // Ears (shape varies by breed!)
    if (c.id === 'charlie' || c.id === 'bella' || c.id === 'winston') {
      // Pointed / tall upright ears
      var earH = c.id === 'charlie' ? 6 : 5;
      px(ctx, hx + 1, hy - earH + 2, 3, earH, c.earColor);
      px(ctx, hx + 8, hy - earH + 2, 3, earH, c.earColor);
      if (c.id === 'charlie') {
        dot(ctx, hx + 2, hy, '#cf8b3c');
        dot(ctx, hx + 9, hy, '#cf8b3c');
      }
    } else {
      // Floppy ears on sides of head
      px(ctx, hx - 2, hy + 2, 3, 6, c.earColor);
      px(ctx, hx + headW - 1 + hOff, hy + 2, 3, 6, c.earColor);
    }

    // Main head block
    px(ctx, hx + hOff, hy + 1, headW, headH, c.coatShade);
    px(ctx, hx + 1 + hOff, hy, headW - 2, headH, c.coat);

    // Character-specific head markings!
    if (c.id === 'ditto') {
      // Chestnut patches on left & right of head + white stripe down center
      px(ctx, hx, hy + 1, 4, 7, '#a65822');
      px(ctx, hx + 8, hy + 1, 4, 7, '#a65822');
      px(ctx, hx + 4, hy, 4, 9, '#ffffff');
    } else if (c.id === 'charlie') {
      // Dark German Shepherd back/cap
      px(ctx, hx + 1, hy, 10, 4, '#241f1c');
      if (dir === 0) px(ctx, hx + 2, hy + 3, 8, 6, '#2e2722');
    } else if (c.id === 'lucy') {
      // Twin bright RED POLKA-DOT BOWS visible from every angle!
      px(ctx, hx - 1, hy - 1, 4, 3, '#e62236');
      dot(ctx, hx, hy, '#ffffff');
      px(ctx, hx + 9, hy - 1, 4, 3, '#e62236');
      dot(ctx, hx + 11, hy, '#ffffff');
    } else if (c.id === 'bruno') {
      // Fluffy crown & grey bandana knot
      px(ctx, hx, hy, 12, 3, '#f5e4c2');
      px(ctx, hx + 3, hy + 11, 6, 3, '#727b87');
      dot(ctx, hx + 5, hy + 12, '#ffffff');
    } else if (c.id === 'frank') {
      // Dark pug mask on front/side
      if (dir >= 2) {
        px(ctx, hx + (dir === 2 ? 7 : 3), hy + 5, 6, 5, '#222228');
      }
      // Gold chain shimmer
      px(ctx, hx + 2, hy + 10, 8, 2, '#f2c94c');
    }

    // Face features when viewing side (dir=2), front-right (dir=3), or front (dir=4)
    if (dir === 2) {
      // Side profile snout + eye facing right
      px(ctx, hx + 10, hy + 5, 4, 4, c.id === 'frank' ? '#222228' : c.coat);
      px(ctx, hx + 13, hy + 5, 2, 2, '#1a1a20'); // nose
      if (c.id === 'bella') {
        px(ctx, hx + 8, hy + 4, 2, 2, '#d9f263');
      } else if (c.id === 'maxi') {
        px(ctx, hx + 8, hy + 4, 2, 2, '#5a3418');
      } else {
        px(ctx, hx + 8, hy + 4, 2, 2, '#141418');
      }
      if (c.id === 'bruno') dot(ctx, hx + 12, hy + 9, '#ff698e');
    } else if (dir === 3 || dir === 4) {
      var shift = dir === 3 ? 1 : 0;
      if (c.id === 'maxi') {
        // Blue right eye (viewer's left) + brown left eye (viewer's right)
        px(ctx, hx + 2 + shift, hy + 4, 2, 2, '#4fd0ff');
        px(ctx, hx + 7 + shift, hy + 4, 2, 2, '#693c1c');
      } else if (c.id === 'bella') {
        px(ctx, hx + 2 + shift, hy + 4, 3, 2, '#d9f263');
        dot(ctx, hx + 3 + shift, hy + 4, '#111');
        px(ctx, hx + 7 + shift, hy + 4, 3, 2, '#d9f263');
        dot(ctx, hx + 8 + shift, hy + 4, '#111');
      } else {
        px(ctx, hx + 2 + shift, hy + 4, 2, 2, '#141418');
        px(ctx, hx + 7 + shift, hy + 4, 2, 2, '#141418');
      }
      // Nose
      px(ctx, hx + 5 + shift, hy + 6, 2, 2, c.id === 'maxi' || c.id === 'tito' ? '#5c3a3a' : '#141418');
      if (c.id === 'bruno') px(ctx, hx + 5 + shift, hy + 8, 2, 2, '#ff698e');
      if (c.id === 'bella') px(ctx, hx + 5 + shift, hy + 11, 2, 3, '#ffffff');
    }

    return g.canvas;
  }

  // --- ITEM SPRITES (24x24) ---
  function drawItemSprite(type) {
    var g = makeCanvas(24, 24);
    var ctx = g.ctx;
    if (type === 'box') {
      px(ctx, 2, 2, 20, 20, '#ffffff');
      px(ctx, 3, 3, 18, 18, '#ffb703');
      px(ctx, 5, 5, 14, 14, '#fb8500');
      px(ctx, 6, 6, 12, 12, '#ffcf33');
      // Question mark
      px(ctx, 9, 7, 6, 2, '#ffffff');
      px(ctx, 13, 9, 2, 3, '#ffffff');
      px(ctx, 11, 11, 3, 2, '#ffffff');
      px(ctx, 11, 13, 2, 2, '#ffffff');
      px(ctx, 11, 16, 2, 2, '#ffffff');
    } else if (type === 'treat' || type === 'triple_treat') {
      // Dog bone Zoomies Treat!
      var drawBone = function (ox, oy) {
        px(ctx, ox + 2, oy + 4, 12, 4, '#f2c97d');
        px(ctx, ox + 3, oy + 5, 10, 2, '#ffe5ad');
        px(ctx, ox + 0, oy + 2, 4, 4, '#f2c97d');
        px(ctx, ox + 0, oy + 6, 4, 4, '#f2c97d');
        px(ctx, ox + 12, oy + 2, 4, 4, '#f2c97d');
        px(ctx, ox + 12, oy + 6, 4, 4, '#f2c97d');
        // Sparkle outline
        dot(ctx, ox + 7, oy + 1, '#fff3a1');
      };
      if (type === 'treat') {
        drawBone(4, 6);
      } else {
        drawBone(1, 2);
        drawBone(7, 8);
        drawBone(2, 13);
      }
    } else if (type === 'tennis') {
      // Bright green-yellow tennis ball
      px(ctx, 5, 4, 14, 16, '#8ac926');
      px(ctx, 4, 5, 16, 14, '#b5e61d');
      px(ctx, 6, 6, 12, 12, '#ccff33');
      // White curved seam
      px(ctx, 6, 8, 3, 2, '#ffffff');
      px(ctx, 8, 10, 2, 4, '#ffffff');
      px(ctx, 6, 14, 3, 2, '#ffffff');
      px(ctx, 15, 8, 3, 2, '#ffffff');
      px(ctx, 14, 10, 2, 4, '#ffffff');
      px(ctx, 15, 14, 3, 2, '#ffffff');
    } else if (type === 'squeaky') {
      // Red homing squeaky paw/toy
      px(ctx, 5, 4, 14, 16, '#b5172a');
      px(ctx, 4, 6, 16, 12, '#ff2e4c');
      px(ctx, 7, 7, 10, 10, '#ff6b81');
      // Target crosshair glow
      px(ctx, 11, 5, 2, 14, '#ffe066');
      px(ctx, 5, 11, 14, 2, '#ffe066');
      px(ctx, 10, 10, 4, 4, '#ffffff');
    } else if (type === 'yarn') {
      // Pink/magenta yarn ball hazard
      px(ctx, 5, 5, 14, 14, '#9d1b66');
      px(ctx, 4, 7, 16, 10, '#e6399b');
      px(ctx, 6, 6, 12, 12, '#ff66be');
      px(ctx, 6, 9, 12, 1, '#9d1b66');
      px(ctx, 7, 13, 10, 1, '#9d1b66');
      px(ctx, 9, 6, 1, 12, '#9d1b66');
      px(ctx, 14, 6, 1, 12, '#9d1b66');
      // Trailing yarn string
      px(ctx, 17, 17, 4, 2, '#ff66be');
      px(ctx, 19, 19, 3, 2, '#e6399b');
    } else if (type === 'star') {
      // Catnip Rainbow Star
      px(ctx, 10, 2, 4, 20, '#ffd54f');
      px(ctx, 2, 9, 20, 4, '#ffd54f');
      px(ctx, 6, 6, 12, 12, '#ffea75');
      px(ctx, 5, 16, 4, 5, '#ffb703');
      px(ctx, 15, 16, 4, 5, '#ffb703');
      // Cute star eyes
      px(ctx, 9, 9, 2, 4, '#181a24');
      px(ctx, 13, 9, 2, 4, '#181a24');
    } else if (type === 'squirrel') {
      // Cheeky Squirrel Distraction!
      // Bushy tail
      px(ctx, 14, 4, 7, 12, '#9c5221');
      px(ctx, 16, 5, 4, 10, '#c46f33');
      // Body & head
      px(ctx, 6, 9, 9, 10, '#b0612a');
      px(ctx, 5, 5, 8, 7, '#c77338');
      px(ctx, 5, 3, 2, 3, '#9c5221');
      px(ctx, 10, 3, 2, 3, '#9c5221');
      // Eye & acorn
      px(ctx, 7, 7, 2, 2, '#111');
      px(ctx, 3, 13, 4, 4, '#6e3b17');
      px(ctx, 3, 12, 4, 2, '#3d200c');
    } else if (type === 'coin') {
      // Golden Paw Treat Coin on track
      px(ctx, 6, 4, 12, 16, '#c98200');
      px(ctx, 5, 6, 14, 12, '#ffd54f');
      px(ctx, 7, 6, 10, 12, '#ffea80');
      // Paw print inside
      px(ctx, 10, 11, 4, 4, '#b86e00');
      dot(ctx, 9, 9, '#b86e00');
      dot(ctx, 11, 8, '#b86e00');
      dot(ctx, 13, 8, '#b86e00');
      dot(ctx, 14, 9, '#b86e00');
    }
    return g.canvas;
  }

  // --- TRACKSIDE PROP SPRITES (32x40) ---
  function drawPropSprite(type) {
    var g = makeCanvas(32, 40);
    var ctx = g.ctx;
    if (type === 'tree_oak') {
      px(ctx, 12, 24, 8, 15, '#6b4226');
      px(ctx, 14, 25, 3, 13, '#855331');
      px(ctx, 5, 10, 22, 16, '#1f6f35');
      px(ctx, 7, 5, 18, 17, '#2d9348');
      px(ctx, 10, 7, 12, 9, '#48b861');
    } else if (type === 'hydrant') {
      px(ctx, 10, 34, 12, 5, '#8c1620');
      px(ctx, 11, 16, 10, 19, '#d62839');
      px(ctx, 13, 17, 4, 16, '#ff5964');
      px(ctx, 7, 20, 4, 5, '#a81c28');
      px(ctx, 21, 20, 4, 5, '#a81c28');
      px(ctx, 9, 13, 14, 4, '#a81c28');
      px(ctx, 12, 9, 8, 5, '#d62839');
      px(ctx, 14, 7, 4, 3, '#ff5964');
    } else if (type === 'doghouse') {
      px(ctx, 4, 18, 24, 21, '#b8763e');
      px(ctx, 6, 20, 20, 19, '#d49055');
      px(ctx, 2, 14, 28, 6, '#b82a2a');
      px(ctx, 6, 9, 20, 6, '#d63a3a');
      px(ctx, 11, 5, 10, 5, '#e84d4d');
      px(ctx, 11, 24, 10, 15, '#1e1614');
      px(ctx, 12, 22, 8, 3, '#1e1614');
    } else if (type === 'palm') {
      px(ctx, 14, 16, 5, 23, '#9c6b3b');
      px(ctx, 13, 24, 5, 15, '#82552b');
      px(ctx, 3, 10, 13, 5, '#2d9942');
      px(ctx, 16, 10, 13, 5, '#2d9942');
      px(ctx, 6, 5, 20, 6, '#48bf59');
      px(ctx, 1, 14, 8, 4, '#247d35');
      px(ctx, 23, 14, 8, 4, '#247d35');
      px(ctx, 12, 14, 4, 4, '#5c3b1e');
      px(ctx, 17, 14, 4, 4, '#5c3b1e');
    } else if (type === 'umbrella') {
      px(ctx, 15, 18, 2, 21, '#d9d2c5');
      px(ctx, 3, 12, 26, 7, '#e63946');
      px(ctx, 9, 12, 6, 7, '#ffffff');
      px(ctx, 21, 12, 6, 7, '#ffffff');
      px(ctx, 7, 8, 18, 5, '#ff5964');
      px(ctx, 12, 8, 6, 5, '#ffffff');
    } else if (type === 'stool') {
      // Kitchen counter stool / pot
      px(ctx, 8, 20, 3, 19, '#555c6e');
      px(ctx, 21, 20, 3, 19, '#555c6e');
      px(ctx, 9, 30, 14, 2, '#737c91');
      px(ctx, 5, 15, 22, 6, '#c77f3c');
      px(ctx, 7, 13, 18, 4, '#e39e59');
    } else if (type === 'roomba') {
      // Moving Kitchen Roomba hazard!
      px(ctx, 3, 24, 26, 13, '#1e222b');
      px(ctx, 5, 22, 22, 13, '#394052');
      px(ctx, 8, 24, 16, 8, '#525b73');
      px(ctx, 14, 26, 4, 4, '#38e86b'); // glowing green CLEAN button
      px(ctx, 7, 29, 18, 2, '#222630');
    } else if (type === 'pine_snow') {
      px(ctx, 13, 30, 6, 9, '#5e3c23');
      px(ctx, 4, 24, 24, 8, '#1d5e45');
      px(ctx, 7, 16, 18, 9, '#247556');
      px(ctx, 10, 9, 12, 8, '#2d8f69');
      px(ctx, 13, 4, 6, 6, '#e8f6ff');
      px(ctx, 7, 16, 18, 3, '#dff2ff');
      px(ctx, 4, 24, 24, 3, '#dff2ff');
    } else if (type === 'snowman') {
      px(ctx, 7, 24, 18, 15, '#dceeff');
      px(ctx, 9, 14, 14, 12, '#eef8ff');
      px(ctx, 11, 6, 10, 9, '#ffffff');
      px(ctx, 10, 14, 12, 3, '#e63946'); // scarf
      px(ctx, 14, 10, 5, 2, '#ff7b00'); // carrot nose
      px(ctx, 12, 8, 2, 2, '#111');
      px(ctx, 17, 8, 2, 2, '#111');
    } else if (type === 'neon_cat') {
      px(ctx, 14, 22, 4, 17, '#2d3142');
      px(ctx, 4, 6, 24, 18, '#16132b');
      px(ctx, 5, 7, 22, 16, '#ff2e97');
      px(ctx, 7, 9, 18, 12, '#16132b');
      // Glowing neon cat face
      px(ctx, 10, 10, 3, 3, '#38f2ff');
      px(ctx, 19, 10, 3, 3, '#38f2ff');
      px(ctx, 10, 12, 12, 7, '#38f2ff');
      px(ctx, 12, 14, 2, 2, '#16132b');
      px(ctx, 18, 14, 2, 2, '#16132b');
    } else if (type === 'toy_block') {
      px(ctx, 4, 12, 24, 27, '#e63946');
      px(ctx, 6, 14, 20, 23, '#ffd54f');
      px(ctx, 8, 16, 16, 19, '#4cc9f0');
      // Letter "M"
      px(ctx, 10, 19, 3, 12, '#ffffff');
      px(ctx, 19, 19, 3, 12, '#ffffff');
      px(ctx, 13, 21, 2, 4, '#ffffff');
      px(ctx, 17, 21, 2, 4, '#ffffff');
      px(ctx, 15, 23, 2, 4, '#ffffff');
    } else if (type === 'rainbow_pillar') {
      var cols = ['#ff4d6d', '#ff9e00', '#ffd54f', '#4ade80', '#38bdf8', '#a855f7'];
      for (var i = 0; i < 6; i++) {
        px(ctx, 10, 8 + i * 5, 12, 5, cols[i]);
      }
      px(ctx, 8, 4, 16, 5, '#fff6b0');
      px(ctx, 12, 1, 8, 4, '#ffffff');
    } else if (type === 'crab') {
      // Moving sandy beach crab hazard
      px(ctx, 6, 25, 20, 10, '#e63946');
      px(ctx, 8, 23, 16, 9, '#ff595e');
      px(ctx, 2, 20, 6, 6, '#e63946');
      px(ctx, 24, 20, 6, 6, '#e63946');
      px(ctx, 10, 20, 3, 4, '#ffffff');
      px(ctx, 19, 20, 3, 4, '#ffffff');
      dot(ctx, 11, 21, '#111');
      dot(ctx, 20, 21, '#111');
    }
    return g.canvas;
  }

  function buildSpriteBank() {
    var bank = {
      portraits: {},
      karts: {},
      items: {},
      props: {}
    };

    CHARACTERS.forEach(function (c) {
      bank.portraits[c.id] = drawPetPortrait(c);
      bank.karts[c.id] = [];
      for (var dir = 0; dir < 8; dir++) {
        bank.karts[c.id][dir] = [
          drawKartSprite(c, dir, 0),
          drawKartSprite(c, dir, 1)
        ];
      }
    });

    ['box', 'treat', 'triple_treat', 'tennis', 'squeaky', 'yarn', 'star', 'squirrel', 'coin'].forEach(function (id) {
      bank.items[id] = drawItemSprite(id);
    });

    ['tree_oak', 'hydrant', 'doghouse', 'palm', 'umbrella', 'stool', 'roomba', 'pine_snow', 'snowman', 'neon_cat', 'toy_block', 'rainbow_pillar', 'crab'].forEach(function (id) {
      bank.props[id] = drawPropSprite(id);
    });

    return bank;
  }

  window.MaxiCart.Characters = CHARACTERS;
  window.MaxiCart.getCharacter = function (id) {
    for (var i = 0; i < CHARACTERS.length; i++) {
      if (CHARACTERS[i].id === id) return CHARACTERS[i];
    }
    return CHARACTERS[0];
  };
  window.MaxiCart.Sprites = null;
  window.MaxiCart.initSprites = function () {
    if (!window.MaxiCart.Sprites) {
      window.MaxiCart.Sprites = buildSpriteBank();
    }
    return window.MaxiCart.Sprites;
  };
})();
