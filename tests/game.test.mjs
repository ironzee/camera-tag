import test from 'node:test';
import assert from 'node:assert/strict';
import {CARD, containBox, createTagGame, inside} from '../src/game.mjs';
const box=[{x:.25,y:.25},{x:.75,y:.25},{x:.75,y:.75},{x:.25,y:.75}];

test('exact stationary card and fresh, in-bounds polygon are required',()=>{
  const game=createTagGame();
  game.observe('unrelated QR content',box,100);assert.equal(game.tap(.5,.5,120),'miss');
  game.observe(CARD,[...box].fill(box[0]),150);assert.equal(game.tap(.5,.5,160),'miss');
  game.observe(CARD,box,200);assert.equal(game.tap(.2,.5,220),'miss');
  assert.equal(game.tap(.5,.5,526),'miss');assert.equal(game.tap(.5,.5,190),'miss');
  game.observe(CARD,box,560);assert.equal(game.tap(.5,.5,605),'point');assert.equal(game.score,1);
  assert.ok(inside(box,.25,.25));assert.ok(!inside(box,NaN,.5));
});
test('a scored card must really leave view, short tracking dropouts cannot add a point',()=>{
  const game=createTagGame();
  game.observe(CARD,box,100);assert.equal(game.tap(.5,.5,103),'point');
  assert.equal(game.tap(.5,.5,200),'already');
  game.observe(null,null,250);game.observe(CARD,box,800);
  assert.equal(game.tap(.5,.5,820),'already');
  game.observe(null,null,900);game.observe(null,null,1200);game.observe(CARD,box,1555);
  assert.equal(game.tap(.5,.5,1570),'point');assert.equal(game.score,2);
  game.clearView();assert.equal(game.tap(.5,.5,1600),'miss');
  game.observe(CARD,box,2300);assert.equal(game.tap(.5,.5,2320),'already');
  game.reset();game.observe(CARD,box,2400);assert.equal(game.tap(.5,.5,2420),'point');assert.equal(game.score,1);
});
test('contain geometry preserves portrait and landscape camera proportions',()=>{
 assert.deepEqual(containBox(360,480,1280,720),{x:0,y:138.75,w:360,h:202.5});
 assert.deepEqual(containBox(800,300,480,640),{x:287.5,y:0,w:225,h:300});
 assert.equal(containBox(360,480,0,0),null);
});
