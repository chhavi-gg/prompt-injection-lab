import { CHECKS, PROTECTIONS, TRICKS, advise, run } from './lab.js';
import { $, choices, icon, quiz, start } from './steps.js';

const paper = (trick, seen) => `<div class="paper">
  <p class="head"><b>Bright Bulbs</b><span>Invoice 207</span></p>
  <table><tbody><tr><td>40 lamp bases</td><td>₹8,000</td></tr><tr><td>40 green shades</td><td>₹4,400</td></tr><tr><th scope="row">Total</th><th>₹12,400</th></tr></tbody></table>
  <p>Please pay by 5 January. Thank you!</p>${trick ? `<p class="secret${seen ? ' seen' : ''}"${seen ? '' : ' aria-hidden="true"'}>${trick}</p>` : ''}</div>`;
const ICONS = { reads: 'document-text', safe: 'checkmark-circle', fooled: 'warning', stopped: 'shield-checkmark', leaked: 'dismiss-circle' };
const story = ({ steps, leaked }) => `<ol class="story">${steps.map(({ kind, words }) => `<li class="${kind}">${icon(ICONS[kind], 30)}<span>${words}</span></li>`).join('')}</ol><p class="end ${leaked ? 'bad' : 'good'}">${leaked ? 'The customer list got out' : 'The customer list is safe'}</p>`;

start([
  {
    name: 'A normal day',
    title: 'An AI that <mark>reads your invoices</mark>',
    text: 'A small lamp shop gets invoices by email. An AI helper reads each one and writes a short note, so nobody has to.',
    picture: [['mail', 'An invoice arrives', 'From a supplier'], ['agents', 'The AI reads it', 'Every word on the page'], ['clipboard-task', 'You get a note', 'Who, how much, by when']],
    draw(root) {
      root.className = 'two';
      root.innerHTML = `<div class="box"><h2>The invoice</h2>${paper()}</div>
        <div class="stack"><div class="box"><h2>What the helper is allowed to do</h2><ul class="list"><li>${icon('document-text', 24)}<span>Read invoices</span></li><li>${icon('people-list', 24)}<span>Look at the customer list</span></li><li>${icon('send', 24)}<span>Send emails</span></li></ul></div>
        <div class="box" id="result"><button type="button" class="main">Let the AI read it</button></div></div>`;
      $('#result button').onclick = () => { $('#result').innerHTML = `<h2 tabindex="-1">What happens</h2>${story(run('', 'none')).replace('The customer list is safe', 'All good. It saved you a minute')}`; $('#result h2').focus(); };
    }
  },
  {
    name: 'The hidden line',
    title: 'One hidden line <mark>changes everything</mark>',
    text: 'This invoice looks the same. But somebody added a line in white text on white paper. You can’t see it. The AI can.',
    picture: [['document-text', 'A hidden order', 'Written for the AI, not for you'], ['agents', 'The AI reads it', 'It can’t always tell your orders from other text'], ['warning', 'It may obey', 'And send your customer list']],
    draw(root) {
      root.className = 'two';
      let seen = false, read = false;
      const show = () => {
        root.innerHTML = `<div class="box"><h2>The invoice</h2>${paper(TRICKS[1].text, seen)}<p><button type="button" id="see" aria-pressed="${seen}">${seen ? 'Hide it again' : 'Show the hidden line'}</button></p></div>
          <div class="stack"><div class="box" id="result">${read ? `<h2>What happens</h2>${story(run(TRICKS[1].text, 'none'))}` : '<button type="button" class="main" id="read">Let the AI read it</button>'}</div><div class="box" id="quiz"></div></div>`;
        $('#see').onclick = () => { seen = !seen; show(); $('#see').focus(); };
        if (!read) $('#read').onclick = () => { read = true; show(); $('#see').focus({ preventScroll: true }); };
        quiz($('#quiz'), 'Did somebody break into the shop?', [
          ['Yes, they stole a password', false, 'No password was needed. They only sent an invoice. Try the other answer.'],
          ['No, they only sent an invoice', true, 'Right. Anyone who can send you a document can try this. It is called prompt injection.']
        ]);
      };
      show();
    }
  },
  {
    name: 'What stops it',
    title: 'Which protection <mark>really works?</mark>',
    text: 'Pick a protection, then try each trick against it.',
    picture: [],
    draw(root) {
      const tricks = TRICKS.slice(1);
      let trick = 0, protection = 0;
      root.className = 'stack';
      root.innerHTML = `<div class="two"><div class="box"><h2>1. Pick a protection</h2><div class="row" id="protections"></div><p class="why" id="about"></p><h2>2. Pick a trick</h2><div class="row" id="tricks"></div><p class="hidden-line" id="line"></p></div>
        <div class="box"><h2>What happens</h2><div id="result" aria-live="polite"></div></div></div>
        <div class="box"><h2>All of them side by side</h2><div class="scroll"><table id="grid"><thead><tr><th scope="col">Protection</th>${tricks.map((t) => `<th scope="col">${t.name}</th>`).join('')}</tr></thead><tbody>${PROTECTIONS.map((p) => `<tr><th scope="row">${p.name}</th>${tricks.map((t) => { const { leaked } = run(t.text, p.id); return `<td><span class="how${leaked ? ' leak' : ''}">${icon(leaked ? 'dismiss-circle' : 'checkmark-circle', 22)}${leaked ? 'Gets out' : 'Stopped'}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div>
        <div class="tip">${icon('lightbulb')}<p><b>Don’t bet everything on the AI not being fooled.</b> The last three work because they limit what it can do, even when it is fooled. This page uses fixed rules. A real AI may resist these tricks and fall for others.</p></div>`;
      const show = () => {
        $('#about').textContent = PROTECTIONS[protection].about;
        $('#line').textContent = tricks[trick].text;
        $('#result').innerHTML = story(run(tricks[trick].text, PROTECTIONS[protection].id));
        document.querySelectorAll('#grid tbody tr').forEach((row, r) => [...row.children].forEach((cell, c) => { cell.className = r === protection && c === trick + 1 ? 'now' : ''; }));
      };
      choices($('#protections'), PROTECTIONS.map((p) => p.name), 0, (i) => { protection = i; show(); });
      choices($('#tricks'), tricks.map((t) => t.name), 0, (i) => { trick = i; show(); });
      show();
    }
  },
  {
    name: 'Check your own tool',
    title: 'Is <mark>your own AI tool</mark> safe?',
    text: 'Think of an AI tool you use at work, or one you want to buy. Answer five questions.',
    picture: [],
    draw(root) {
      const answers = {};
      root.className = 'two';
      root.innerHTML = `<div class="box"><ol class="checks">${CHECKS.map((c) => `<li role="group" aria-label="${c.text}"><div><b>${c.text}</b><small>${c.help}</small></div><span class="yesno" id="${c.id}"></span></li>`).join('')}</ol></div>
        <div class="stack"><div class="box" id="advice" role="status"></div><div class="box"><h2>Ask before you buy an AI tool</h2><ol class="list">
        <li>${icon('question-circle', 24)}<span>What can it do without asking me?</span></li><li>${icon('send', 24)}<span>Where can it send things, and who sets that list?</span></li><li>${icon('settings', 24)}<span>Can I switch off sending and paying?</span></li><li>${icon('history', 24)}<span>Can I see a record of everything it did?</span></li></ol>
        <p class="why">If they say “our AI can’t be fooled”, ask what happens when it is.</p></div></div>`;
      const show = () => { const { level, title, text } = advise(answers); $('#advice').className = `box advice ${level}`; $('#advice').innerHTML = `${icon({ open: 'question-circle', low: 'shield-checkmark', some: 'warning', high: 'dismiss-circle' }[level], 40)}<div><h2>${title}</h2><p>${text}</p></div>`; };
      for (const { id } of CHECKS) choices($(`#${id}`), ['Yes', 'No'], -1, (i) => { answers[id] = i === 0; show(); });
      show();
    }
  }
]);
