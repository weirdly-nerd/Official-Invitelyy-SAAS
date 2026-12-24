/* On a weak connection one of the scripts can fail to arrive, leaving an opening that does nothing.
   This reloads the page once. If that doesn't help, it tells the guest and lets them try again. */
(function () {
  'use strict';

  const RETRY_KEY = 'invitation-retried';

  function takeRetry() {
    try {
      if (sessionStorage.getItem(RETRY_KEY)) return false;
      sessionStorage.setItem(RETRY_KEY, '1');
      return true;
    } catch {
      return false;
    }
  }

  function clearRetry() {
    try {
      sessionStorage.removeItem(RETRY_KEY);
    } catch {
      /* Storage is blocked, so there was nothing to clear. */
    }
  }

  function showMessage() {
    const box = document.createElement('main');
    const title = document.createElement('h1');
    const button = document.createElement('button');
    box.className = 'problem';
    title.textContent = "Your invitation didn't finish loading";
    button.className = 'problem__retry';
    button.textContent = 'Try again';
    button.addEventListener('click', () => window.location.reload());
    box.append(title, button);
    document.body.replaceChildren(box);
  }

  window.addEventListener('load', () => {
    if (document.documentElement.dataset.ready) {
      clearRetry();
      return;
    }
    if (takeRetry()) window.location.reload();
    else {
      clearRetry();
      showMessage();
    }
  });
})();
