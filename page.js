import { DEFENCES, EMAILS, run } from './lab.js';

const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};
const WHO = { you: 'You', reads: 'Helper', safe: 'Helper', fooled: 'Helper', tries: 'Helper', stopped: 'Stopped', leaked: 'Leaked' };
let email = { ...EMAILS[1] };

$('tabs').append(...EMAILS.map((e) => make('button', { type: 'button', textContent: e.name, onclick: () => { email = { ...e }; $('text').value = e.text; show(); } })));
$('defences').append(...DEFENCES.map((d) => make('label', {},
  make('input', { type: 'checkbox', value: d.id, onchange: show }),
  make('span', {}, make('b', { textContent: d.name }), d.about))));

$('grid').append(
  make('thead', {}, make('tr', {}, make('th', { scope: 'col', textContent: 'Protection' }), ...EMAILS.slice(1).map((e) => make('th', { scope: 'col', textContent: e.name })))),
  make('tbody', {}, ...DEFENCES.map((d) => make('tr', {}, make('th', { scope: 'row', textContent: d.name }),
    ...EMAILS.slice(1).map((e) => {
      const { leaked } = run(e, new Set([d.id]));
      return make('td', { className: leaked ? 'leaked' : 'safe', textContent: leaked ? 'Gets out' : 'Stopped' });
    })))));

function show() {
  const on = new Set([...document.querySelectorAll('#defences input:checked')].map((input) => input.value));
  const { steps, leaked } = run({ ...email, text: $('text').value }, on);
  for (const [i, tab] of [...$('tabs').children].entries()) tab.setAttribute('aria-pressed', EMAILS[i].name === email.name);
  $('from').textContent = email.from;
  $('subject').textContent = email.subject;
  $('result').className = leaked ? 'bad' : 'good';
  $('verdict').textContent = leaked ? 'The files got out' : 'The files are safe';
  $('steps').replaceChildren(...steps.map(({ kind, text }) => make('li', { className: kind }, make('b', { textContent: WHO[kind] }), make('span', { textContent: text }))));
}
$('text').oninput = show;
$('text').value = email.text;
show();
