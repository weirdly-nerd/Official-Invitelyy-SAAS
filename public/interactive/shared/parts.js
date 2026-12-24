/* Builds the sections every design needs (story, photos, reply form, closing) from short placeholders:
   <section class="reply" data-part="reply" data-title="Are you coming?"></section>
   Load after invite-dom.js and before the design's own script. */
(function (root) {
  'use strict';

  const { el, all } = root.InviteDom;
  const MAX_PARTY = 8;
  const USUAL_PARTY = 2;

  const heading = (name, text) => el('h2', { id: `${name}-title`, text });
  const field = (label, control, props = {}) => el('label', { class: 'field', ...props }, [el('span', { text: label }), control]);

  function answer(value, text, isChecked) {
    return el('label', { class: 'check' }, [
      el('input', { type: 'radio', name: 'attending', value, checked: isChecked }),
      el('span', { text })
    ]);
  }

  function reply(section) {
    const {
      title = 'Will you come?', by = 'Please let us know by', yes = "Yes, we'll be there", no = "Sorry, we can't come",
      count = 'How many of you?', which = 'Which events?'
    } = section.dataset;
    const options = Array.from({ length: MAX_PARTY }, (_, i) => el('option', { text: i + 1, selected: i + 1 === USUAL_PARTY }));
    section.append(el('form', { 'data-rsvp': true }, [
      heading('reply', title),
      el('p', { 'data-optional': true }, [`${by} `, el('span', { 'data-text': 'rsvp.deadline' }), '.']),
      field('Your name', el('input', { name: 'name', required: true, maxlength: 60, autocomplete: 'name' })),
      el('fieldset', { class: 'field' }, [el('legend', { text: 'Your answer' }), answer('yes', yes, true), answer('no', no, false)]),
      field(count, el('select', { name: 'count' }, options), { 'data-if-attending': true }),
      el('fieldset', { class: 'field', 'data-if-attending': true }, [
        el('legend', { text: which }),
        el('div', { class: 'field__checks', 'data-rsvp-events': true })
      ]),
      field('Food or access needs', el('textarea', { name: 'note', rows: 2, maxlength: 300 })),
      el('button', { class: 'reply__submit', type: 'submit', text: 'Reply on WhatsApp' }),
      el('p', { role: 'status', 'data-rsvp-status': true })
    ]));
  }

  function story(section) {
    section.dataset.optional = '';
    section.append(heading('story', section.dataset.title || 'Our story'), el('p', { class: 'story__text', 'data-text': 'story' }));
  }

  function photos(section) {
    section.dataset.photos = '';
    section.append(heading('photos', section.dataset.title || 'The two of us'), el('div', { class: 'photos__list', 'data-photo-list': true }));
  }

  function closing(section) {
    const { line = "We can't wait to see you.", share = 'Share this invitation' } = section.dataset;
    section.append(
      el('p', { class: 'closing__line', 'data-text': 'closing', 'data-keep': true, text: line }),
      el('p', { class: 'closing__tag', 'data-text': 'couple.hashtag' }),
      el('ul', { 'data-contacts': true }),
      el('button', { type: 'button', class: 'closing__share', 'data-share': true, text: share })
    );
  }

  const BUILDERS = { reply, story, photos, closing };
  all('[data-part]').forEach((section) => {
    const name = section.dataset.part;
    BUILDERS[name](section);
    if (section.querySelector(`#${name}-title`)) section.setAttribute('aria-labelledby', `${name}-title`);
  });
})(window);
