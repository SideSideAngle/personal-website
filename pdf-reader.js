/* ------------------------------------------------------------------
   Quick look at a PDF (the résumé, a project report). Where the browser
   can show a PDF inside a page, it opens over the atlas; elsewhere (most
   phones, and narrow windows) the link simply opens the file in a new tab.
   Any link with a data-pdf="Name" attribute works.
------------------------------------------------------------------- */
(function () {
  const reader = document.getElementById('reader');
  if (!reader || !navigator.pdfViewerEnabled) return;
  const page = reader.querySelector('iframe');
  const label = reader.querySelector('.eyebrow');
  const download = reader.querySelector('.reader-bar a');
  let shown = '';

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-pdf]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || innerWidth < 700) return;
    e.preventDefault();
    const href = a.getAttribute('href');
    if (shown !== href) {                       // loaded only when first asked for, and again if another file is asked for
      shown = href;
      page.src = href + '#view=FitH';
      page.title = label.textContent = a.dataset.pdf;
      download.href = href;
      reader.setAttribute('aria-label', a.dataset.pdf);
    }
    reader.showModal();
  });

  reader.querySelector('button').addEventListener('click', () => reader.close());
  reader.addEventListener('click', e => { if (e.target === reader) reader.close(); });   // a click outside the frame
  addEventListener('popstate', () => reader.close());
})();
