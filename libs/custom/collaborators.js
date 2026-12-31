// Collaborators page: the stage above the roster.
// Each person is an <li class="collab-person" data-topic="..."> holding a tile
// with a name (.collab-name), a position (.collab-role) and an affiliation
// (.collab-org). This script adds a panel above the roster that shows the topic
// for whoever the cursor is on, and marks the people who share that topic.
// The last person pointed at stays on the stage, so it is never empty.
// The styles, and the plain cards used on touch screens, are in collaborators.css.
(function () {
  var roster = document.getElementById('collab-roster');
  if (!roster) return;
  var people = [].slice.call(roster.querySelectorAll('.collab-person'));
  if (!people.length) return;

  var pointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function text(person, selector) {
    var node = person.querySelector(selector);
    return node ? node.textContent : '';
  }

  // The stage repeats what the list already says, so screen readers skip it.
  var stage = el('div', 'collab-stage');
  stage.setAttribute('aria-hidden', 'true');

  var head = el('div', 'collab-stage-head');
  head.appendChild(el('span', 'collab-stage-cap', 'Working together on'));
  var hint = el('span', 'collab-stage-hint', 'Hover over a name');
  var hintIcon = el('i', 'fa-solid fa-arrow-pointer');
  hint.insertBefore(hintIcon, hint.firstChild);
  head.appendChild(hint);

  var body = el('div', 'collab-stage-body');
  var topicLine = el('span', 'collab-stage-topic');
  var whoLine = el('span', 'collab-stage-who');
  var whoName = el('b');
  var whoRole = el('span');
  whoLine.appendChild(document.createTextNode('with '));
  whoLine.appendChild(whoName);
  whoLine.appendChild(whoRole);
  body.appendChild(topicLine);
  body.appendChild(whoLine);

  stage.appendChild(head);
  stage.appendChild(body);
  roster.insertBefore(stage, roster.firstChild);
  roster.classList.add('is-live');

  var current = null;

  function fill(person) {
    topicLine.textContent = person.getAttribute('data-topic');
    whoName.textContent = text(person, '.collab-name');
    whoRole.textContent = ' \u00b7 ' + text(person, '.collab-role') + ' at ' + text(person, '.collab-org');
  }

  // Keep the stage as tall as its longest entry needs. Otherwise a topic that
  // wraps would push the roster down, away from under the cursor.
  function reserve() {
    if (!current || (pointer && !pointer.matches)) return;
    var tallest = 0;
    body.style.minHeight = '';
    people.forEach(function (person) {
      fill(person);
      tallest = Math.max(tallest, body.offsetHeight);
    });
    fill(current);
    body.style.minHeight = tallest + 'px';
  }

  function show(person, byUser) {
    if (byUser) roster.classList.add('is-used');
    if (current === person) return;
    current = person;

    var topic = person.getAttribute('data-topic');
    fill(person);

    people.forEach(function (other) {
      other.classList.toggle('is-primary', other === person);
      other.classList.toggle('is-team', other !== person && other.getAttribute('data-topic') === topic);
    });

    // Play the entrance again for the new text.
    body.classList.remove('is-in');
    void body.offsetWidth;
    body.classList.add('is-in');
  }

  people.forEach(function (person) {
    var tile = person.querySelector('.collab-tile');
    // A person without a site is not a link; let the keyboard reach them too.
    if (tile.tagName !== 'A') tile.tabIndex = 0;

    tile.addEventListener('mouseenter', function () {
      if (pointer && !pointer.matches) return;
      show(person, true);
    });
    tile.addEventListener('focus', function () {
      if (pointer && !pointer.matches) return;
      show(person, true);
    });
  });

  show(people[0], false);
  reserve();

  var pending = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(reserve);
  });
  window.addEventListener('load', reserve);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
})();
