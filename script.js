const copyButton = document.querySelector('#copy-citation');
const copyStatus = document.querySelector('#copy-status');
const citation = document.querySelector('#bibtex');

if (copyButton && citation) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      copyStatus.textContent = 'Citation copied.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(citation);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Citation selected. Press Ctrl+C or ⌘C to copy.';
    }
  });
}

const sections = [...document.querySelectorAll('.paper-section')];
const contentsLinks = [...document.querySelectorAll('.contents a')];
let scrollPending = false;
function updateContents() {
  const readingLine = window.innerHeight * 0.3;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= readingLine) current = section;
  }
  for (const link of contentsLinks) {
    if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  scrollPending = false;
}
if (sections.length) {
  window.addEventListener('scroll', () => {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(updateContents);
    }
  }, { passive: true });
  window.addEventListener('resize', updateContents);
  updateContents();
}

// Enhance the result groups into keyboard-accessible domain tabs.
// Without JavaScript (and when printing), all seven tables remain visible.
const resultTabs = document.querySelector('.result-tabs');
if (resultTabs) {
  const tabs = [...resultTabs.querySelectorAll('button[data-panel]')];
  function selectResultTab(selected, focus = false) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.dataset.panel).hidden = !active;
    }
    if (focus) selected.focus();
  }
  resultTabs.setAttribute('role', 'tablist');
  for (const [index, tab] of tabs.entries()) {
    const panel = document.getElementById(tab.dataset.panel);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => selectResultTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        selectResultTab(tabs[next], true);
      }
    });
  }
  selectResultTab(tabs[0]);
  resultTabs.hidden = false;
}

// Keep only the experiment currently being watched playing.
const videos = [...document.querySelectorAll('video')];
for (const video of videos) {
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
  });
}
