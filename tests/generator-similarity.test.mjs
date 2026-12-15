import assert from 'node:assert/strict';
import '../web/multi-exam-generator.js';
const G=globalThis.BILVIONGENERATOR34;const a={id:'a',exam:'TYT',prompt:'Bir cismin toplam kinetik enerjisi nasıl hesaplanır?'},b={...a,id:'b',prompt:'Bir cismin toplam kinetik enerjisi nasıl hesaplanır!'};assert.equal(G.similarity(a.prompt,b.prompt),1);assert.deepEqual(G.flagSimilar([b],[a]),[{id:'b',similarTo:'a'}]);assert.deepEqual(G.flagSimilar([{...b,exam:'AYT'}],[a]),[]);assert.equal(G.similarity('a b','a b'),0);
