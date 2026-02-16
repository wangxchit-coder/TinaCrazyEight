
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Suit, GameState, PlayerType, GameStatus } from './types';
import { createDeck, shuffle, isValidMove, getAiMove, getBestSuit } from './utils/gameLogic';
import PlayingCard from './components/PlayingCard';
import { SUITS, SUIT_SYMBOLS, SUIT_COLORS } from './constants.tsx';
import { getStrategicAdvice } from './services/geminiService';

const App: React.FC = () => {
  // Game state
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [discardPile, setDiscardPile] = useState<Card[]>([]);
  const [activeSuit, setActiveSuit] = useState<Suit | null>(null);
  const [turn, setTurn] = useState<PlayerType>('player');
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [gameStatus, setGameStatus] = useState<GameStatus>({ winner: null, message: '' });
  const [showAdvice, setShowAdvice] = useState(false);
  const [advice, setAdvice] = useState<string>("Click 'Ask AI' for tips!");
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  // Initial game setup
  const initGame = () => {
    const fullDeck = shuffle(createDeck());
    const pHand = fullDeck.splice(0, 8);
    const aHand = fullDeck.splice(0, 8);
    
    // Initial top card cannot be an 8 for simplicity of start
    let initialTopIndex = 0;
    while(fullDeck[initialTopIndex].rank === '8') {
      initialTopIndex++;
    }
    const [initialTop] = fullDeck.splice(initialTopIndex, 1);

    setDeck(fullDeck);
    setPlayerHand(pHand);
    setAiHand(aHand);
    setDiscardPile([initialTop]);
    setActiveSuit(initialTop.suit);
    setTurn('player');
    setGameState(GameState.PLAYING);
    setGameStatus({ winner: null, message: '' });
    setAdvice("Click 'Ask AI' for tips!");
  };

  const handleDraw = useCallback(() => {
    if (turn !== 'player' || gameState !== GameState.PLAYING) return;

    if (deck.length > 0) {
      const newDeck = [...deck];
      const drawnCard = newDeck.pop()!;
      setDeck(newDeck);
      setPlayerHand(prev => [...prev, drawnCard]);
      
      // Check if the drawn card can be played immediately
      const topCard = discardPile[discardPile.length - 1];
      if (!isValidMove(drawnCard, topCard, activeSuit!)) {
         setTurn('ai');
      }
    } else {
      // Deck is empty, turn passes
      setTurn('ai');
    }
  }, [turn, gameState, deck, discardPile, activeSuit]);

  const handlePlayCard = (cardId: string) => {
    if (turn !== 'player' || gameState !== GameState.PLAYING) return;

    const card = playerHand.find(c => c.id === cardId)!;
    const topCard = discardPile[discardPile.length - 1];

    if (isValidMove(card, topCard, activeSuit!)) {
      setPlayerHand(prev => prev.filter(c => c.id !== cardId));
      setDiscardPile(prev => [...prev, card]);
      
      if (card.rank === '8') {
        setGameState(GameState.CHOOSING_SUIT);
      } else {
        setActiveSuit(card.suit);
        setTurn('ai');
      }
    }
  };

  const handleSuitSelection = (suit: Suit) => {
    setActiveSuit(suit);
    setGameState(GameState.PLAYING);
    setTurn('ai');
  };

  // AI Turn effect
  useEffect(() => {
    if (turn === 'ai' && gameState === GameState.PLAYING) {
      const timer = setTimeout(() => {
        const topCard = discardPile[discardPile.length - 1];
        const move = getAiMove(aiHand, topCard, activeSuit!);

        if (move) {
          setAiHand(prev => prev.filter(c => c.id !== move.id));
          setDiscardPile(prev => [...prev, move]);
          if (move.rank === '8') {
            const bestSuit = getBestSuit(aiHand.filter(c => c.id !== move.id));
            setActiveSuit(bestSuit);
          } else {
            setActiveSuit(move.suit);
          }
          setTurn('player');
        } else {
          // AI needs to draw
          if (deck.length > 0) {
            const newDeck = [...deck];
            const drawn = newDeck.pop()!;
            setDeck(newDeck);
            setAiHand(prev => [...prev, drawn]);
            
            // Check if AI can play it
            if (isValidMove(drawn, topCard, activeSuit!)) {
                // AI plays it
                setAiHand(prev => prev.filter(c => c.id !== drawn.id));
                setDiscardPile(prev => [...prev, drawn]);
                if (drawn.rank === '8') {
                   setActiveSuit(getBestSuit(aiHand));
                } else {
                   setActiveSuit(drawn.suit);
                }
            }
          }
          setTurn('player');
        }
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [turn, gameState, aiHand, discardPile, activeSuit, deck]);

  // Check Win Condition
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      if (playerHand.length === 0) {
        setGameState(GameState.GAME_OVER);
        setGameStatus({ winner: 'player', message: 'You Win! 🎉' });
      } else if (aiHand.length === 0) {
        setGameState(GameState.GAME_OVER);
        setGameStatus({ winner: 'ai', message: 'AI Wins! 🤖' });
      }
    }
  }, [playerHand, aiHand, gameState]);

  const handleAskGemini = async () => {
    if (gameState !== GameState.PLAYING || turn !== 'player') return;
    setIsLoadingAdvice(true);
    setShowAdvice(true);
    const topCard = discardPile[discardPile.length - 1];
    const text = await getStrategicAdvice(playerHand, topCard, activeSuit!);
    setAdvice(text);
    setIsLoadingAdvice(false);
  };

  const currentTopCard = discardPile[discardPile.length - 1];

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-between py-4 px-2 sm:p-8 bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 relative">
      
      {/* HUD - Top */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-4">
        <div className="flex flex-col">
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tighter uppercase italic">
            Crazy <span className="text-yellow-400">8</span>s
          </h1>
          <div className="flex items-center gap-2 mt-1">
             <div className={`w-2 h-2 rounded-full ${turn === 'player' ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`}></div>
             <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
               {turn === 'player' ? 'Your Turn' : 'AI Thinking...'}
             </span>
          </div>
        </div>
        
        <button 
          onClick={() => setGameState(GameState.START)}
          className="px-4 py-2 bg-slate-800/50 hover:bg-slate-700/50 rounded-lg text-xs font-bold uppercase transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Opponent Area */}
      <div className="flex flex-col items-center w-full">
        <div className="flex -space-x-8 sm:-space-x-12 mb-2">
          {aiHand.map((c, i) => (
            <PlayingCard key={c.id} card={c} isHidden className="scale-75 sm:scale-90" />
          ))}
        </div>
        <div className="text-xs text-slate-400 font-mono uppercase bg-black/30 px-3 py-1 rounded-full">
          AI Hand: {aiHand.length} cards
        </div>
      </div>

      {/* Center Field */}
      <div className="relative flex flex-col items-center justify-center py-8">
        
        {/* Grounding Info */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-4 flex flex-col items-center">
            {activeSuit && (
              <div className="flex flex-col items-center animate-bounce">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Suit</span>
                <div className={`text-5xl drop-shadow-lg ${SUIT_COLORS[activeSuit]}`}>
                   {SUIT_SYMBOLS[activeSuit]}
                </div>
              </div>
            )}
        </div>

        <div className="flex items-center gap-12">
          {/* Draw Pile */}
          <div className="relative group" onClick={handleDraw}>
             <div className="absolute inset-0 bg-yellow-400 blur-xl opacity-0 group-hover:opacity-20 transition-opacity"></div>
             <div className="cursor-pointer relative">
               <div className="w-16 h-24 sm:w-24 sm:h-36 rounded-lg bg-indigo-900 border-2 border-indigo-400 shadow-2xl flex items-center justify-center hover:scale-105 transition-transform active:scale-95">
                 <div className="text-indigo-200 text-3xl font-black">{deck.length}</div>
               </div>
               {/* Stack effect */}
               <div className="absolute -top-1 -left-1 w-full h-full border-2 border-indigo-400 rounded-lg bg-indigo-900 -z-10 opacity-60"></div>
               <div className="absolute -top-2 -left-2 w-full h-full border-2 border-indigo-400 rounded-lg bg-indigo-900 -z-20 opacity-30"></div>
             </div>
             <div className="mt-2 text-center text-[10px] font-bold text-indigo-300 uppercase">Draw Pile</div>
          </div>

          {/* Discard Pile */}
          <div className="relative">
             {discardPile.map((card, i) => (
               <PlayingCard 
                 key={card.id + i} 
                 card={card} 
                 className={`absolute inset-0 transition-all duration-500`}
                 style={{ 
                   transform: `rotate(${(i * 5) % 360}deg) translate(${Math.sin(i) * 2}px, ${Math.cos(i) * 2}px)`,
                   zIndex: i
                 }}
               />
             ))}
             {/* Invisible placeholder for size */}
             <div className="w-16 h-24 sm:w-24 sm:h-36"></div>
             <div className="mt-2 text-center text-[10px] font-bold text-slate-400 uppercase">Discard</div>
          </div>
        </div>
      </div>

      {/* Player Area */}
      <div className="w-full flex flex-col items-center">
        
        {/* Gemini Advisor */}
        <div className="mb-4 w-full max-w-xl bg-indigo-950/40 border border-indigo-400/20 p-3 rounded-2xl flex items-start gap-4 backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
              <i className="fas fa-brain text-white text-sm"></i>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-black text-indigo-300 uppercase tracking-widest">AI Strategist</span>
                <button 
                    onClick={handleAskGemini}
                    disabled={isLoadingAdvice || turn !== 'player'}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-400/40 hover:bg-indigo-400/20 transition-all active:scale-95 ${isLoadingAdvice ? 'animate-pulse' : ''}`}
                >
                    {isLoadingAdvice ? 'Thinking...' : 'Get Advice'}
                </button>
              </div>
              <p className="text-xs sm:text-sm text-indigo-100 italic leading-snug">
                {advice}
              </p>
            </div>
        </div>

        <div className="flex flex-wrap justify-center -space-x-6 sm:-space-x-8 pb-4">
          {playerHand.map((c, i) => (
            <PlayingCard 
              key={c.id} 
              card={c} 
              isPlayable={turn === 'player' && gameState === GameState.PLAYING && isValidMove(c, currentTopCard, activeSuit!)}
              onClick={() => handlePlayCard(c.id)}
              className="hover:-translate-y-6"
            />
          ))}
        </div>
      </div>

      {/* Modals & Overlays */}
      
      {/* Start Screen */}
      {gameState === GameState.START && (
        <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-300">
            <div className="space-y-2">
              <h2 className="text-6xl font-black italic tracking-tighter text-white uppercase drop-shadow-[0_5px_15px_rgba(255,255,255,0.2)]">
                CRAZY <span className="text-yellow-400">8</span>S
              </h2>
              <p className="text-slate-400 font-medium text-lg">The classic tactical card battle</p>
            </div>
            
            <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-3xl text-left space-y-4 shadow-2xl">
              <div className="flex items-start gap-4">
                 <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center text-black font-bold shrink-0">8</div>
                 <p className="text-sm text-slate-300 leading-relaxed">
                   <span className="text-white font-bold underline">8s are wild</span>: Play them anytime to change the current suit.
                 </p>
              </div>
              <div className="flex items-start gap-4">
                 <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center text-white shrink-0"><i className="fas fa-layer-group"></i></div>
                 <p className="text-sm text-slate-300 leading-relaxed">
                   <span className="text-white font-bold">Match It</span>: You must match the suit or rank of the top card.
                 </p>
              </div>
              <div className="flex items-start gap-4">
                 <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center text-white shrink-0"><i className="fas fa-brain"></i></div>
                 <p className="text-sm text-slate-300 leading-relaxed">
                   <span className="text-white font-bold">Gemini Advisor</span>: Stuck? Ask our built-in AI for strategic tips.
                 </p>
              </div>
            </div>

            <button 
              onClick={initGame}
              className="group relative w-full py-4 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black text-xl uppercase tracking-widest rounded-2xl shadow-[0_10px_0_rgb(180,140,0)] active:shadow-none active:translate-y-2 transition-all"
            >
              Start Battle
            </button>
          </div>
        </div>
      )}

      {/* Choice Modal (Crazy 8) */}
      {gameState === GameState.CHOOSING_SUIT && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border-2 border-yellow-400 p-8 rounded-3xl shadow-2xl text-center">
            <h3 className="text-2xl font-black text-yellow-400 mb-6 uppercase italic">Choose New Suit</h3>
            <div className="grid grid-cols-2 gap-4">
              {SUITS.map(s => (
                <button
                  key={s}
                  onClick={() => handleSuitSelection(s)}
                  className={`p-6 bg-slate-700/50 hover:bg-slate-600 rounded-2xl flex flex-col items-center gap-2 border-2 border-transparent hover:border-white transition-all group`}
                >
                  <span className={`text-5xl group-hover:scale-125 transition-transform ${SUIT_COLORS[s]}`}>
                    {SUIT_SYMBOLS[s]}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{s}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === GameState.GAME_OVER && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4">
           <div className="text-center space-y-6">
              <div className="text-8xl mb-4 animate-bounce">
                {gameStatus.winner === 'player' ? '🏆' : '💀'}
              </div>
              <h2 className={`text-6xl font-black uppercase italic tracking-tighter ${gameStatus.winner === 'player' ? 'text-yellow-400' : 'text-slate-400'}`}>
                {gameStatus.message}
              </h2>
              <button 
                onClick={initGame}
                className="px-12 py-4 bg-white text-slate-900 font-black rounded-full hover:scale-110 active:scale-95 transition-transform uppercase tracking-widest"
              >
                Play Again
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default App;
