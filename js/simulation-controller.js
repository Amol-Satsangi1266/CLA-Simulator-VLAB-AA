import { normalizeBinary, randomBinary, toDecimal } from './binary-utils.js';
import { calculateRipple } from './ripple-logic.js';
import { hierarchicalCLA } from './hierarchical-cla.js';

let activeIndex = -1;
let timer = null;
let selectedBit = 0;
let lastValid = null;
const byId = id => document.getElementById(id);

const template = `
  <section class="card simple-inputs">
    <div><div class="eyebrow">Live inputs</div><h2>Set the operands</h2><p>Results update as you type. Use Play to watch the signals appear.</p></div>
    <div class="simple-controls">
      <label>Width<select id="width"><option value="4">4 bits</option><option value="8">8 bits</option><option value="16">16 bits</option><option value="32">32 bits</option></select></label>
      <label>Architecture<select id="architecture"><option value="cla">Carry Look-Ahead</option><option value="ripple">Ripple Carry</option></select></label>
      <label>Carry in<select id="cin"><option value="0">0</option><option value="1">1</option></select></label>
      <label>Operand A<input id="operand-a" value="1011" inputmode="numeric" autocomplete="off" spellcheck="false"></label>
      <label>Operand B<input id="operand-b" value="0111" inputmode="numeric" autocomplete="off" spellcheck="false"></label>
      <div class="simple-actions"><button id="randomize" class="btn btn-secondary">Random</button><button id="clear-inputs" class="btn btn-ghost">Clear</button></div>
    </div>
    <div id="sim-error" class="callout" hidden></div>
  </section>
  <section class="card simple-board">
    <div class="live-header"><div><div class="eyebrow">Live calculation</div><h2 id="width-label">4-bit adder</h2></div><div id="result-main" class="live-result">10010</div></div>
    <p id="result-summary" class="muted">A + B + Cin</p>
    <div class="signal-board">
      <div class="signal-row"><strong>A</strong><div id="bits-a" class="signal-cells"></div></div>
      <div class="signal-row"><strong>B</strong><div id="bits-b" class="signal-cells"></div></div>
      <div class="signal-row signal-derive"><strong>G</strong><div id="bits-g" class="signal-cells"></div></div>
      <div class="signal-row signal-derive"><strong>P</strong><div id="bits-p" class="signal-cells"></div></div>
      <div class="signal-row"><strong>C</strong><div id="bits-c" class="signal-cells carry-cells"></div></div>
      <div class="signal-row signal-sum"><strong>SUM</strong><div id="bits-s" class="signal-cells"></div></div>
    </div>
    <div class="signal-key"><span><i class="key-dot green"></i>Generate</span><span><i class="key-dot orange"></i>Propagate</span><span><i class="key-dot blue"></i>Active animation step</span></div>
    <div class="simple-runner"><div class="run-buttons"><button id="play-run" class="btn btn-primary">▶ Play animation</button><button id="pause-run" class="btn btn-secondary">Pause</button><button id="previous-step" class="btn btn-ghost">Previous</button><button id="next-step" class="btn btn-ghost">Next</button><button id="reset-run" class="btn btn-ghost">Reset</button></div><div class="run-progress"><div id="run-progress-fill"></div></div><p id="stage-note" aria-live="polite">Operands are ready. Values calculate live.</p></div>
  </section>
  <section class="card simple-explanation"><strong>How to read this view</strong><span>G marks a bit that creates a carry. P marks a bit that passes a carry. The carry row shows C₀ through the final carry; the sum row shows each output bit.</span></section>`;

function error(message = '') {
  const node = byId('sim-error');
  node.hidden = !message;
  node.textContent = message;
}

function readState() {
  const width = Number(byId('width').value);
  const a = normalizeBinary(byId('operand-a').value, width);
  const b = normalizeBinary(byId('operand-b').value, width);
  const cin = Number(byId('cin').value);
  const cla = hierarchicalCLA(a, b, cin);
  const ripple = calculateRipple(a, b, cin);
  if (cla.result !== ripple.result) throw new Error('The two adder models produced different results.');
  return { width, a, b, cin, cla, ripple };
}

function bitsRow(id, bits, selected = -1, classes = []) {
  byId(id).innerHTML = bits.map((value, index) => {
    const bitIndex = bits.length - 1 - index;
    return `<button type="button" class="signal-cell ${classes[index] || ''} ${selected === bitIndex ? 'bit-selected' : ''}" data-bit="${bitIndex}" aria-label="Bit ${bitIndex}: ${value}"><small>${bitIndex}</small><b>${value}</b></button>`;
  }).join('');
}

function processSteps(state) {
  const mode = byId('architecture').value;
  const steps = [
    { kind: 'input', text: `Read A=${state.a}, B=${state.b}, and carry-in ${state.cin}.` },
    { kind: 'signals', text: 'Calculate Generate (G) and Propagate (P) for every bit.' }
  ];
  if (mode === 'ripple') {
    for (let bit = 0; bit < state.width; bit++) steps.push({ kind: 'carry', bit, text: `Ripple carry reaches bit ${bit + 1}: C${bit + 1}=${state.ripple.C[bit + 1]}.` });
  } else {
    steps.push({ kind: 'carry', text: `Look-ahead logic calculates all carries together: ${state.cla.C.join(' · ')}.` });
  }
  steps.push({ kind: 'sum', text: `Sum is ${state.cla.sum}, with final carry ${state.cla.carryOut}.` });
  return steps;
}

function render() {
  let state;
  try {
    state = readState();
    error();
    lastValid = state;
  } catch (e) {
    error(e.message);
    state = lastValid;
    if (!state) return;
  }

  const { width, a, b, cla, ripple, cin } = state;
  selectedBit = Math.min(selectedBit, width - 1);
  ['bits-a', 'bits-b', 'bits-g', 'bits-p', 'bits-s'].forEach(id => byId(id).style.setProperty('--bit-count', width));
  byId('bits-c').style.setProperty('--bit-count', width + 1);
  const mode = byId('architecture').value;
  const result = mode === 'ripple' ? ripple : cla;
  byId('width-label').textContent = `${width}-bit ${mode === 'ripple' ? 'Ripple Carry' : 'Carry Look-Ahead'} adder`;
  byId('result-main').textContent = result.result;
  byId('result-summary').textContent = `${Number.parseInt(a, 2)} + ${Number.parseInt(b, 2)} + ${cin} = ${Number.parseInt(result.result, 2)} (decimal)`;

  const reverse = value => [...value].reverse();
  const aBits = [...a], bBits = [...b];
  const signalStepActive = activeIndex >= 0 && processSteps(state)[activeIndex]?.kind === 'signals';
  bitsRow('bits-a', aBits, selectedBit);
  bitsRow('bits-b', bBits, selectedBit);
  bitsRow('bits-g', reverse(cla.G.join('')).map(String), selectedBit, cla.G.slice().reverse().map(g => g ? `gen ${signalStepActive ? 'active' : ''}` : ''));
  bitsRow('bits-p', reverse(cla.P.join('')).map(String), selectedBit, cla.P.slice().reverse().map(p => p ? `prop ${signalStepActive ? 'active' : ''}` : ''));

  const carries = result.C.map(String);
  byId('bits-c').innerHTML = carries.map((carry, index) => {
    const activeCarry = activeIndex >= 0 && (() => {
      const step = processSteps(state)[activeIndex];
      return step?.kind === 'carry' && (mode === 'cla' || step.bit + 1 === index);
    })();
    const done = activeIndex >= 0 && (() => {
      const steps = processSteps(state);
      const lastDone = steps.slice(0, activeIndex + 1).filter(s => s.kind === 'carry').at(-1);
      if (!lastDone) return false;
      return mode === 'cla' ? lastDone.kind === 'carry' : index <= lastDone.bit + 1;
    })();
    return `<div class="signal-cell carry-cell ${activeCarry ? 'active' : done ? 'done' : ''}"><small>C${index}</small><b>${carry}</b></div>`;
  }).join('');

  const sumBits = [...result.sum];
  bitsRow('bits-s', sumBits, selectedBit, sumBits.map((_, i) => activeIndex >= 0 && processSteps(state)[activeIndex]?.kind === 'sum' ? 'sum-active' : ''));
  const steps = processSteps(state);
  byId('stage-note').textContent = activeIndex < 0 ? 'Values update live. Press Play or Next to animate the calculation.' : steps[activeIndex].text;
  byId('run-progress-fill').style.width = activeIndex < 0 ? '0%' : `${(activeIndex + 1) / steps.length * 100}%`;
  document.querySelectorAll('[data-bit]').forEach(button => button.onclick = () => { selectedBit = Number(button.dataset.bit); render(); });
}

function resetAnimation() {
  clearInterval(timer);
  timer = null;
  activeIndex = -1;
  render();
}

function resizeInput(input, width) {
  const value = input.value.trim();
  if (/^[01]+$/.test(value)) input.value = value.length > width ? value.slice(-width) : value.padStart(width, '0');
}

export function initSimulation() {
  const root = document.querySelector('.sim-work');
  if (!root) return;
  root.innerHTML = template;
  ['operand-a', 'operand-b'].forEach(id => byId(id).addEventListener('input', () => { resetAnimation(); }));
  ['cin', 'architecture'].forEach(id => byId(id).addEventListener('change', resetAnimation));
  byId('width').addEventListener('change', () => {
    resizeInput(byId('operand-a'), Number(byId('width').value));
    resizeInput(byId('operand-b'), Number(byId('width').value));
    selectedBit = 0;
    resetAnimation();
  });
  byId('randomize').onclick = () => {
    const width = Number(byId('width').value);
    byId('operand-a').value = randomBinary(width);
    byId('operand-b').value = randomBinary(width);
    selectedBit = 0;
    resetAnimation();
  };
  byId('clear-inputs').onclick = () => {
    const width = Number(byId('width').value);
    byId('operand-a').value = '0'.repeat(width);
    byId('operand-b').value = '0'.repeat(width);
    byId('cin').value = '0';
    resetAnimation();
  };
  byId('play-run').onclick = () => {
    clearInterval(timer);
    let state;
    try { state = readState(); } catch (e) { error(e.message); return; }
    const steps = processSteps(state);
    if (activeIndex >= steps.length - 1) activeIndex = -1;
    const advance = () => {
      if (activeIndex >= steps.length - 1) { clearInterval(timer); timer = null; return; }
      activeIndex++;
      render();
    };
    advance();
    timer = setInterval(advance, 650);
  };
  byId('pause-run').onclick = () => { clearInterval(timer); timer = null; };
  byId('next-step').onclick = () => {
    clearInterval(timer); timer = null;
    let steps;
    try { steps = processSteps(readState()); } catch (e) { error(e.message); return; }
    activeIndex = Math.min(steps.length - 1, activeIndex + 1);
    render();
  };
  byId('previous-step').onclick = () => {
    clearInterval(timer); timer = null;
    activeIndex = Math.max(-1, activeIndex - 1);
    render();
  };
  byId('reset-run').onclick = resetAnimation;
  render();
}
