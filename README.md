# TreeForge — Monte Carlo Tree Search Lab

Play tic-tac-toe against an AI with **no strategy programmed in**. Before every move it imagines thousands of random games, grows a search tree, and picks the branch that wins most often — the same Monte Carlo Tree Search idea behind AlphaGo.

**Live demo:** https://treeforge-dilawars-projects-825d5766.vercel.app/

## Features
- Play X against the MCTS AI, with score tracking
- Open the AI's brain: visit counts, win-rate bars and UCB scores for every candidate move, overlaid on the board
- Tune simulations per move (100–20,000 — try 100 and beat it) and the UCB exploration constant
- Analyze any position, AI vs AI autoplay, preset positions (fork trap, must-block, win-in-one)
- Plain-English explainer of the 4 MCTS steps: select, expand, simulate, backpropagate

## Tech stack
Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS. Hand-written MCTS + UCB1 engine in `lib/mcts.ts`. Fully client-side, no API keys, nothing uploaded.

## Run locally
```bash
npm install
npm run dev
```
Then open http://localhost:3000
