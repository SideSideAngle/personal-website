/* ------------------------------------------------------------------
   Quick look at the résumé. Where the browser can show a PDF inside a
   page, it opens over the atlas; elsewhere (most phones, and narrow
   windows) the link simply opens the file in a new tab.
------------------------------------------------------------------- */
(function () {
  const reader = document.getElementById('reader');
  if (!reader || !navigator.pdfViewerEnabled) return;
  const page = reader.querySelector('iframe');

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-resume]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || innerWidth < 700) return;
    e.preventDefault();
    if (!page.getAttribute('src')) page.src = a.getAttribute('href') + '#view=FitH';   // loaded only when first asked for
    reader.showModal();
  });

  reader.querySelector('button').addEventListener('click', () => reader.close());
  reader.addEventListener('click', e => { if (e.target === reader) reader.close(); });   // a click outside the frame
  addEventListener('popstate', () => reader.close());
})();
