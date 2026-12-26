const assert = require("node:assert/strict");
const createDuel = require("../assets/js/kite.js");

function advance(game, seconds) {
  for (let i = 0; i < seconds * 120; i++) game.update(1 / 120);
}
for (const width of [390, 1440]) {
  const game = createDuel();
  game.pull();
  advance(game, 1);
  assert.equal(game.cuts, 0, "a pull with no crossing must miss");
  for (let round = 0; round < game.goal; round++) {
    const pointerX = (round % 2 ? 0.1 : 0.9) * width;
    game.aim(pointerX / width, 0.42);
    advance(game, 0.6);
    assert.ok(game.cross, "both strings intersect");
    game.pull();
    advance(game, 0.1);
    assert.equal(game.cuts, round + 1);
    assert.equal(game.cross, null);
    game.pull();
    advance(game, 1.3);
    assert.equal(game.cuts, round + 1, "one cut per rival");
  }
  assert.ok(game.over);
  assert.equal(game.lives, 3);
  console.log(width, "victory passed");
}

const loss = createDuel();
for (let i = 0; i < 3; i++) {
  loss.aim(i % 2 ? 0.1 : 0.9, 0.5);
  advance(loss, 4.4);
  assert.equal(loss.lives, 2 - i);
}
assert.ok(loss.over);
assert.equal(loss.cuts, 0);
console.log("Rival cuts and game over passed");
