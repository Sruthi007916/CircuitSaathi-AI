# Project memory

## Product intent & audience

- **CircuitSaathi AI** — interactive virtual electronics lab + learning platform for ECE students. Tagline: "Learn Electronics. Build Circuits. Explore the World of Signals."
- Audience: ECE students, beginner-first (simple explanations before advanced detail). Positioning: premium edtech product, not a student project.
- Core modules (all functional, no placeholders): Home, Learn by Subject (19 ECE subjects: Network Theory → IoT), Component Encyclopedia (36 components), Virtual Circuit Lab, Experiments, Signal Analyzer, AI ECE Assistant, Formula Book, Quizzes & Practice, My Learning Progress.
- Subject content pattern: intro/objectives, 3 difficulty levels, chapters, formulas with symbol definitions, diagrams, applications, solved numericals, common mistakes, revision notes, quizzes, related components/experiments.
- Component detail pages: symbol, pin diagram, working principle, specs, types, applications, pros/cons, example circuits, knowledge-check questions.

## Brand personality & voice

- "Saathi" (companion) tone: friendly, encouraging lab-partner feel; makes students feel their whole electronics journey lives in one place.
- Beginner-friendly explanations precede technical depth.

## Visual design & UX direction

- Midnight-navy lab aesthetic; animated PCB-track background; live oscilloscope on home page; floating component illustrations; blinking LEDs.
- Glassmorphism cards with neon borders; ECE-themed SVG/CSS illustrations (original, no stock).
- Honors `prefers-reduced-motion`.
- Responsive across desktop/tablet/mobile; professional sidebar navigation; every control/search/button must work.
- Live, reactive UIs: sliders/waveforms update in real time; LEDs glow when simulation says they conduct.

## Decisions, constraints & rationale

- Stack: React + Vite + TypeScript + Tailwind CSS + lucide-react icons (per `.bolt/prompt` global instructions); path alias `@/` → `src/`.
- Circuit lab uses a real nodal-analysis solver; results clearly labelled as solver-computed. Unsupported circuits must never be presented as physically simulated — distinguish calculated vs illustrative values (integrity requirement).
- Signal Analyzer: sine/square/triangle/sawtooth/pulse; controls for amplitude, frequency, phase, DC offset, time scale; computed peak, Vpp, RMS, period, frequency, phase difference.
- AI Assistant: built-in curated ECE answer bank, clearly labelled as built-in. If Gemini integration is added later, it must go through a secure backend endpoint — never expose API keys in frontend. No fake AI responses.
- Learning progress/XP/streaks/preferences persisted in localStorage (no backend DB). Any future auth/secrets belong in secure storage, never in code or memory.
- Data as reusable typed structures (subjects, components, formulas, experiments, quizzes); folders: pages, components, data, utilities, styles.
- Experiments: guided format (objective, components, diagram, procedure, expected output, theory, observations, result, viva questions) + one-click lab circuit templates.
- Build/typecheck verified passing; dead code removed from Lab page.

## Open questions & assumptions

- No backend yet; Gemini API integration is optional/deferred — pending user decision.
- Simulation scope: solver handles basic DC circuits (battery, R, LED, diode, switch, C, L, lamp); dynamic/transient analysis (RC/RL/RLC time behavior, AC, op-amps, 555, digital logic) not yet solver-backed — clarify how far to take physical simulation vs illustrative mode.
- 10 guided experiments implemented vs the 20 requested — may need expansion.
- Content depth per subject (19 subjects × full pattern) may need iterative enrichment beyond initial sample content.