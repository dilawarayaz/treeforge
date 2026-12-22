"use client";
import { useMemo, useState } from "react";
import { Board, runMcts, winner, turnOf, MctsResult } from "../lib/mcts";

const PRESETS: {name:string; board:Board; note:string}[] = [
  { name:"Empty board", board:Array(9).fill(null), note:"Where does MCTS open? Watch the centre dominate." },
  { name:"Fork trap", board:["X",null,null,null,"O",null,null,null,"X"], note:"Classic fork setup — only an edge reply saves O." },
  { name:"Must block", board:["X","X",null,null,"O",null,null,null,null], note:"One move avoids losing next turn. Simulations find it fast." },
  { name:"Win in one", board:["O","O",null,"X","X",null,"X",null,null], note:"O to move can finish it — win rate should spike near 100%." },
];
const cellName = (i:number)=>`${["top","middle","bottom"][Math.floor(i/3)]}-${["left","centre","right"][i%3]}`;

export default function Home(){
  const [board,setBoard]=useState<Board>(Array(9).fill(null));
  const [sims,setSims]=useState(2000);
  const [c,setC]=useState(1.41);
  const [analysis,setAnalysis]=useState<MctsResult|null>(null);
  const [thinking,setThinking]=useState(false);
  const [score,setScore]=useState({you:0,ai:0,draws:0});
  const [log,setLog]=useState<string[]>(["You are X. Click any cell — the AI replies after imagining thousands of games."]);
  const w=winner(board); const turn=turnOf(board);
  const statByMove=useMemo(()=>{ const m=new Map<number,any>(); analysis?.stats.forEach(s=>m.set(s.move,s)); return m; },[analysis]);

  function finish(b:Board){
    const ww=winner(b);
    if(ww==="X"){ setScore(s=>({...s,you:s.you+1})); setLog(l=>["🏆 You win! Rare — screenshot it.",...l]); }
    else if(ww==="O"){ setScore(s=>({...s,ai:s.ai+1})); setLog(l=>["🤖 AI wins. The tree saw it coming.",...l]); }
    else if(ww==="draw"){ setScore(s=>({...s,draws:s.draws+1})); setLog(l=>["🤝 Draw — perfect play from both sides.",...l]); }
    return !!ww;
  }
  function aiMove(b:Board){
    if(winner(b)) return;
    setThinking(true);
    setTimeout(()=>{
      const r=runMcts(b,sims,c,Date.now()%100000);
      setAnalysis(r);
      const nb=[...b]; nb[r.bestMove]="O"; setBoard(nb); setThinking(false);
      const st=r.stats.find(s=>s.move===r.bestMove);
      setLog(l=>[`AI played ${cellName(r.bestMove)} after ${sims.toLocaleString()} simulations — that branch was visited ${st?.visits.toLocaleString()} times with ${(100*(st?.winRate??0)).toFixed(0)}% estimated win rate.`,...l].slice(0,6));
      finish(nb);
    },30);
  }
  function play(i:number){
    if(board[i]||w||thinking||turn!=="X") return;
    const nb=[...board]; nb[i]="X"; setBoard(nb); setAnalysis(null);
    if(!finish(nb)) aiMove(nb);
  }
  function analyze(){
    if(w) return; setThinking(true);
    setTimeout(()=>{ const r=runMcts(board,sims,c,7); setAnalysis(r); setThinking(false);
      setLog(l=>[`Analyzed ${turn}'s options with ${sims.toLocaleString()} simulations. Best: ${cellName(r.bestMove)} (${(100*(r.stats[0]?.winRate??0)).toFixed(0)}% win rate, ${r.stats[0]?.visits.toLocaleString()} visits).`,...l].slice(0,6));
    },30);
  }
  function aiVsAi(){
    let b:Board=Array(9).fill(null); setBoard(b); setAnalysis(null); setThinking(true);
    const step=()=>{
      if(winner(b)){ setThinking(false); finish(b); return; }
      const r=runMcts(b,Math.min(sims,3000),c,Date.now()%100000); setAnalysis(r);
      b=[...b]; b[r.bestMove]=turnOf(b); setBoard(b);
      setTimeout(step,650);
    }; setTimeout(step,100);
  }
  function reset(preset?:Board){ setBoard(preset?[...preset]:Array(9).fill(null)); setAnalysis(null); }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-emerald-400 font-semibold tracking-wide">🌳 MONTE CARLO TREE SEARCH LAB</p>
        <h1 className="text-4xl md:text-5xl font-extrabold mt-2">TreeForge</h1>
        <p className="text-slate-300 mt-3 max-w-3xl">This AI has <b>no strategy programmed in</b>. Before every move it plays thousands of random games in its head, grows a search tree, and picks the branch that wins most often — the same idea behind AlphaGo. Play it, then open its brain.</p>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">{w? (w==="draw"?"Draw 🤝":`${w} wins`) : thinking? "🤖 AI is imagining futures…" : `${turn} to move`}</h2>
              <div className="text-sm text-slate-400">You {score.you} · AI {score.ai} · Draws {score.draws}</div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 max-w-sm mx-auto">
              {board.map((v,i)=>{ const st=statByMove.get(i); return (
                <button key={i} onClick={()=>play(i)} className={`aspect-square rounded-xl text-5xl font-extrabold relative transition ${v==="X"?"bg-sky-500/20 text-sky-300":v==="O"?"bg-rose-500/20 text-rose-300":"bg-slate-800 hover:bg-slate-700"}`}>
                  {v ?? (st? <span className="text-sm font-bold text-emerald-300">{Math.round(st.winRate*100)}%</span>:"")}
                  {st && !v && <span className="absolute bottom-1 inset-x-0 text-[10px] text-slate-400">{st.visits.toLocaleString()} visits</span>}
                </button>);})}
            </div>
            <div className="flex flex-wrap gap-2 mt-5">
              <button onClick={()=>reset()} className="bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-lg">New game</button>
              <button onClick={analyze} disabled={!!w||thinking} className="bg-slate-800 px-4 py-2 rounded-lg font-semibold disabled:opacity-40">🔍 Analyze position</button>
              <button onClick={aiVsAi} disabled={thinking} className="bg-slate-800 px-4 py-2 rounded-lg font-semibold disabled:opacity-40">🤖 AI vs AI</button>
            </div>
            <div className="mt-5 space-y-4">
              <label className="block text-sm">Simulations per move: <b>{sims.toLocaleString()}</b>
                <input type="range" min={100} max={20000} step={100} value={sims} onChange={e=>setSims(+e.target.value)} className="w-full accent-emerald-400"/>
                <span className="text-slate-400">Few simulations = blunders. Try 100 and beat it!</span></label>
              <label className="block text-sm">Exploration constant (UCB c): <b>{c.toFixed(2)}</b>
                <input type="range" min={0.1} max={3} step={0.01} value={c} onChange={e=>setC(+e.target.value)} className="w-full accent-emerald-400"/>
                <span className="text-slate-400">Low = exploit the best-known move. High = explore wild branches.</span></label>
            </div>
            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-300">Try a position:</p>
              <div className="flex flex-wrap gap-2 mt-2">{PRESETS.map(p=>(
                <button key={p.name} title={p.note} onClick={()=>{reset(p.board); setLog(l=>[p.note,...l].slice(0,6));}} className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full text-sm">{p.name}</button>))}
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="font-bold text-lg">🧠 Inside the tree</h2>
              {!analysis ? <p className="text-slate-400 text-sm mt-2">Make a move or press Analyze — every candidate move will appear here with its visit count, win rate and UCB score.</p> :
              <div className="mt-3 space-y-2">{analysis.stats.map((s,idx)=>(
                <div key={s.move}>
                  <div className="flex justify-between text-sm"><span>{idx===0?"⭐ ":""}{cellName(s.move)}</span><span className="text-slate-400">{s.visits.toLocaleString()} visits · UCB {s.ucb.toFixed(2)}</span></div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden"><div className={`h-full ${idx===0?"bg-emerald-400":"bg-sky-500"}`} style={{width:`${Math.max(2,s.winRate*100)}%`}}/></div>
                  <p className="text-xs text-slate-400">{(s.winRate*100).toFixed(1)}% estimated win rate for the player who moves here</p>
                </div>))}</div>}
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="font-bold">How MCTS thinks — 4 steps, thousands of times</h2>
              <ol className="list-decimal ml-5 mt-2 space-y-1 text-sm text-slate-300">
                <li><b>Select:</b> walk down the tree choosing branches by UCB = win rate + exploration bonus.</li>
                <li><b>Expand:</b> add one new move to the tree.</li>
                <li><b>Simulate:</b> play random moves until someone wins.</li>
                <li><b>Backpropagate:</b> update visits & wins on the whole path.</li>
              </ol>
              <p className="text-sm text-slate-400 mt-3">AlphaGo used this exact loop with a neural network guiding it to beat the world Go champion. Here it runs 100% in your browser — no API keys, nothing uploaded.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="font-bold">Game log</h2>
              <ul className="mt-2 space-y-1 text-sm text-slate-300">{log.map((l,i)=><li key={i}>{l}</li>)}</ul>
            </div>
          </section>
        </div>
        <footer className="text-slate-500 text-sm mt-10">Built with Next.js + TypeScript + Tailwind CSS · Monte Carlo Tree Search + UCB1, hand-written · Tool #68 in a daily build-in-public series</footer>
      </div>
    </main>
  );
}
