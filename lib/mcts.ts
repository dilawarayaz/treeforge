export type Cell = "X" | "O" | null;
export type Board = Cell[];
export const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export function winner(b: Board): "X"|"O"|"draw"|null {
  for (const [a,c,d] of LINES) if (b[a] && b[a]===b[c] && b[a]===b[d]) return b[a] as "X"|"O";
  return b.every(Boolean) ? "draw" : null;
}
export function emptyCells(b: Board){ return b.map((v,i)=>v? -1:i).filter(i=>i>=0); }
export function turnOf(b: Board): "X"|"O" { return b.filter(v=>v==="X").length <= b.filter(v=>v==="O").length ? "X":"O"; }

interface Node { board: Board; move: number; parent: Node|null; children: Node[]; untried: number[]; visits: number; wins: number; }
function makeNode(board: Board, move=-1, parent: Node|null=null): Node {
  return { board, move, parent, children: [], untried: winner(board)?[]:emptyCells(board), visits:0, wins:0 };
}
function rollout(boardIn: Board, rng: ()=>number): "X"|"O"|"draw" {
  const b=[...boardIn]; let w=winner(b);
  while(!w){ const e=emptyCells(b); const m=e[Math.floor(rng()*e.length)]; b[m]=turnOf(b); w=winner(b); }
  return w;
}
export interface MoveStat { move:number; visits:number; winRate:number; ucb:number; }
export interface MctsResult { bestMove:number; stats:MoveStat[]; totalSims:number; rootWinRate:number; }
export function runMcts(board: Board, simulations:number, exploration=1.41, seed=42): MctsResult {
  let s=seed>>>0; const rng=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const root=makeNode([...board]); const me=turnOf(board);
  for(let i=0;i<simulations;i++){
    let node=root;
    // Selection (UCB1)
    while(node.untried.length===0 && node.children.length>0){
      const player=turnOf(node.board);
      node=node.children.reduce((best,ch)=>{
        const exploit = player===me ? ch.wins/ch.visits : 1-(ch.wins/ch.visits);
        const ucb = exploit + exploration*Math.sqrt(Math.log(node.visits)/ch.visits);
        const bExploit = player===me ? best.wins/best.visits : 1-(best.wins/best.visits);
        const bUcb = bExploit + exploration*Math.sqrt(Math.log(node.visits)/best.visits);
        return ucb>bUcb?ch:best;
      });
    }
    // Expansion
    if(node.untried.length>0 && !winner(node.board)){
      const idx=Math.floor(rng()*node.untried.length); const move=node.untried.splice(idx,1)[0];
      const nb=[...node.board]; nb[move]=turnOf(node.board);
      const child=makeNode(nb,move,node); node.children.push(child); node=child;
    }
    // Simulation + backpropagation (wins counted from root player's view)
    const result=rollout(node.board,rng);
    const score = result==="draw"?0.5: result===me?1:0;
    let n: Node|null=node;
    while(n){ n.visits++; n.wins+=score; n=n.parent; }
  }
  const stats: MoveStat[] = root.children.map(ch=>({
    move:ch.move, visits:ch.visits, winRate: ch.visits?ch.wins/ch.visits:0,
    ucb: (ch.wins/ch.visits)+exploration*Math.sqrt(Math.log(root.visits)/ch.visits),
  })).sort((a,b)=>b.visits-a.visits);
  return { bestMove: stats[0]?.move ?? -1, stats, totalSims: simulations, rootWinRate: root.visits?root.wins/root.visits:0 };
}
export function bestLine(board: Board, sims:number, c:number): number[] {
  const line:number[]=[]; let b=[...board];
  while(!winner(b) && line.length<9){ const r=runMcts(b,Math.max(200,Math.floor(sims/2)),c,123+line.length); if(r.bestMove<0)break; line.push(r.bestMove); b[r.bestMove]=turnOf(b); }
  return line;
}
