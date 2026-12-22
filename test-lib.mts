import { runMcts, winner } from "./lib/mcts.ts";
// must block X X _
let r=runMcts(["X","X",null,null,"O",null,null,null,null],3000,1.41,1); console.log("block?",r.bestMove===2,r.stats[0]);
// win in one for O
r=runMcts(["O","O",null,"X","X",null,"X",null,null],3000,1.41,2); console.log("win?",r.bestMove===2,r.stats[0]);
// empty: centre or corner, winRate sane
r=runMcts(Array(9).fill(null),5000,1.41,3); console.log("empty best",r.bestMove,"stats",r.stats.length,"visits sum",r.stats.reduce((a,s)=>a+s.visits,0));
console.log("winner",winner(["X","X","X",null,null,null,null,null,null]));
