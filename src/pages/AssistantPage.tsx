import { useState } from 'react';
import { Bot, Send, Sparkles, User, Info } from 'lucide-react';
import { assistantBank } from '../data/quiz';
import type { AssistantAnswer } from '../data/types';

interface Msg { role: 'user' | 'bot'; text: string; related?: string[]; question?: string }

function findAnswer(input: string): AssistantAnswer | null {
  const q = input.toLowerCase();
  let best: { a: AssistantAnswer; score: number } | null = null;
  for (const entry of assistantBank) {
    let score = 0;
    for (const kw of entry.keywords) if (q.includes(kw)) score += kw.length;
    if (score > 0 && (!best || score > best.score)) best = { a: entry, score };
  }
  return best?.a ?? null;
}

export function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'bot',
      text: 'Namaste! I\'m your CircuitSaathi learning assistant, powered by a built-in ECE knowledge base. Ask me about Ohm\'s law, capacitors, BJT vs MOSFET, bridge rectifiers, waveforms, 555 timers, resonance, transformers, sampling — or ask for viva questions.',
    },
  ]);
  const [input, setInput] = useState('');

  const ask = (text: string) => {
    if (!text.trim()) return;
    const match = findAnswer(text);
    const userMsg: Msg = { role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        match
          ? { role: 'bot', text: match.answer.map((a) => a).join('\n\n'), related: match.related, question: match.question }
          : {
              role: 'bot',
              text: [
                'I don\'t have a curated answer for that in my built-in knowledge base yet — and I won\'t invent one.',
                'Try asking about: Ohm\'s law, Kirchhoff\'s laws, capacitors, inductors, BJT vs MOSFET, bridge rectifiers, resonance, op-amps, the 555 timer, transformers, waveforms, or the sampling theorem.',
                'You can also find these topics in Learn by Subject and the Formula Book.',
              ].join('\n\n'),
            },
      ]);
    }, 350);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-4xl flex-col lg:h-[calc(100vh-6rem)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">AI ECE Assistant</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <Info size={13} className="text-amber-400" />
            Running on the built-in CircuitSaathi ECE knowledge base (no external AI configured)
          </p>
        </div>
        <div className="hidden rounded-2xl border border-cyan-500/25 bg-midnight-900/70 p-3 sm:block">
          <Bot size={26} className="text-cyan-400" />
        </div>
      </div>

      {/* messages */}
      <div className="glass-card mt-4 flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${m.role === 'bot' ? 'bg-cyan-500/15 text-cyan-400' : 'bg-violet-500/15 text-violet-300'}`}>
                {m.role === 'bot' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${m.role === 'bot' ? 'border border-cyan-500/15 bg-midnight-800/80' : 'bg-violet-500/15'}`}>
                {m.question && <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-cyan-400">{m.question}</div>}
                <div className="space-y-2 text-sm leading-relaxed text-slate-300">
                  {m.text.split('\n\n').map((p, j) => <p key={j}>{p}</p>)}
                </div>
                {m.related && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {m.related.map((r) => (
                      <button key={r} onClick={() => ask(`Explain ${r}`)} className="chip border-cyan-500/30 bg-cyan-500/10 text-[10px] text-cyan-300 hover:bg-cyan-500/20">
                        <Sparkles size={10} /> {r}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* suggested prompts */}
        <div className="border-t border-midnight-600/60 p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {['Explain Kirchhoff\'s Voltage Law', 'How does a capacitor work?', 'Difference between BJT and MOSFET', 'Explain a bridge rectifier', 'Give me viva questions about Digital Electronics'].map((s) => (
              <button key={s} onClick={() => ask(s)} className="chip border-midnight-500 bg-midnight-800/70 text-[10px] text-slate-400 transition-colors hover:border-cyan-500/40 hover:text-cyan-300">
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); ask(input); }}
            className="flex gap-2"
          >
            <input
              className="input-dark flex-1"
              placeholder="Ask any ECE question… e.g. Explain resonance"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn-primary !px-4" aria-label="Send"><Send size={16} /></button>
          </form>
        </div>
      </div>
    </div>
  );
}
