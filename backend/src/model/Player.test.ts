import { test } from "node:test";
import assert from "node:assert/strict";
import { Player } from "./Player.js";
import { Sentences } from "./Sentences.js";
import { Games } from "./Games.js";
import { Mode } from "../Enum/Mode.js";

// Les réponses et les stats passent par l'API secrète : on la simule
globalThis.fetch = async () =>
  new Response(JSON.stringify({ answer: "Il faut que je sois à l'heure." }));

async function newSentence() {
  const sentence = new Sentences(1, "Il faut que je soi à l'heure.", "GRAMMAR", 2, 1);
  await sentence.get_reponse();
  return sentence;
}

test("une bonne réponse sans point final ni majuscule est acceptée", async () => {
  const sentence = await newSentence();
  assert.equal(sentence.check_reponse("il faut que je sois à l'heure"), true);
  assert.equal(sentence.check_reponse("Il faut que je soi à l'heure."), false);
  assert.equal(sentence.check_reponse(" "), false);
});

test("fin de partie : rang, XP, Elo et une seule réponse comptée par phrase", async () => {
  const sentence = await newSentence();
  const alice = new Player("a", "Alice", {} as any);
  const bob = new Player("b", "Bob", {} as any);
  alice.elo = 1500;
  bob.elo = 900;
  const game = new Games(Mode.BATTLE_ROYALE, [bob, alice], "X");
  game.id = 1;
  for (const player of [alice, bob]) player.changecurrentSentence(sentence);

  alice.addSubmit("Il faut que je sois à l'heure.");
  alice.addSubmit("Il faut que je sois à l'heure."); // renvoyée : ne rapporte rien
  bob.addSubmit("Il faut que je soi à l'heure.");
  game.updateRanking();
  assert.deepEqual([alice.rank, alice.points, bob.rank, bob.points], [1, 20, 2, 0]);

  alice.finish = bob.finish = true;
  assert.equal(game.endGame(), true);
  assert.ok(alice.xp > bob.xp);
  assert.ok(alice.eloGained > 0 && bob.eloGained < 0);
  assert.equal(alice.elo, 1500); // la cote n'est pas écrasée par le gain
});

test("mots/min : une réponse fausse ne compte pas, même très longue", async () => {
  const player = new Player("p", "Paul", {} as any);
  player.changecurrentSentence(await newSentence());
  await new Promise((r) => setTimeout(r, 20)); // temps de réponse non nul
  player.addSubmit("mot ".repeat(1000));
  assert.equal(player.wordsPerMin, 0);
});

test("à égalité de points, le plus rapide gagne", () => {
  const slow = new Player("s", "Lent", {} as any);
  const fast = new Player("f", "Rapide", {} as any);
  slow.points = fast.points = 20;
  slow.avgTime = 9;
  fast.avgTime = 3;
  const game = new Games(Mode.BATTLE_ROYALE, [slow, fast], "X");
  game.updateRanking();
  assert.equal(fast.rank, 1);
});

test("endurance : 3 fautes éliminent, XP bonus, Battle Royale sans vies", async () => {
  const sentence = await newSentence();
  const alice = new Player("a", "Alice", {} as any);
  const bob = new Player("b", "Bob", {} as any);
  const game = new Games(Mode.ENDURANCE, [alice, bob], "X");
  game.id = 1;

  for (let i = 0; i < 3; i++) {
    bob.responses = {}; // nouvelle phrase à chaque tour
    bob.changecurrentSentence(sentence);
    game.submitAnswer(bob, "faux");
  }
  assert.deepEqual([bob.lives, bob.state], [0, "eliminated"]);

  alice.changecurrentSentence(sentence);
  game.submitAnswer(alice, "Il faut que je sois à l'heure.");
  assert.deepEqual([alice.lives, alice.state, alice.rank], [3, "normal", 1]);

  alice.finish = bob.finish = true;
  game.endGame();
  // Battle Royale : 200 (1er) + 20 (1 juste) + 10 (série) = 230, ×1,5 en Endurance
  assert.equal(alice.xp, 345);

  const br = new Games(Mode.BATTLE_ROYALE, [bob], "Y");
  bob.responses = {};
  bob.lives = 3;
  bob.changecurrentSentence(sentence);
  br.submitAnswer(bob, "faux");
  assert.equal(bob.lives, 3);
});

test("battle royale : fautes et attaques remplissent la jauge, le dernier en jeu gagne", async () => {
  const sentence = await newSentence();
  const players = ["a", "b", "c"].map((id) => new Player(id, id, {} as any));
  const [alice, bob, carol] = players;
  const game = new Games(Mode.BATTLE_ROYALE, players, "X");
  const answer = (p: Player, text: string) => {
    p.responses = {}; // nouvelle phrase à chaque tour
    p.changecurrentSentence(sentence);
    return game.submitAnswer(p, text);
  };

  // 4 fautes : jauge pleine, éliminée
  for (let i = 0; i < 4; i++) answer(carol, "faux");
  assert.deepEqual([carol.gauge, carol.state], [100, "eliminated"]);

  // Une bonne réponse attaque le seul adversaire encore en jeu
  const attack = answer(alice, "Il faut que je sois à l'heure.");
  assert.equal(attack?.target, bob);
  assert.equal(bob.gauge, 15);

  // Bob tombe : Alice, dernière en jeu, gagne
  while (bob.state === "normal") answer(bob, "faux");
  assert.equal(alice.state, "winner");
  // Classement : la gagnante, puis les éliminés du plus tard au plus tôt
  assert.deepEqual(game.list_players.map((p) => p.id), ["a", "b", "c"]);
});
