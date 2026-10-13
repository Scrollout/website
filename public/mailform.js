// Bot gates for the request forms. The recipient is only decoded after all of them pass:
// honeypot empty, a real (trusted) key or pointer event, and at least MIN_MS spent on the form.
var MIN_MS = 3000;
document.querySelectorAll('form.mail-form').forEach(function (form) {
  var status = form.querySelector('.form-status');
  var fallback = form.querySelector('.fallback');
  var started = 0;
  var human = false;
  ['keydown', 'pointerdown', 'focusin'].forEach(function (t) {
    form.addEventListener(t, function (e) {
      if (!started) started = Date.now();
      if (e.isTrusted && t !== 'focusin') human = true;
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    if (data.get('website')) { status.textContent = 'Opening your email app...'; return; } // honeypot: pretend, do nothing
    if (!e.isTrusted || !human || !started || Date.now() - started < MIN_MS) {
      status.textContent = 'Please check your details and press the button again.';
      return;
    }
    data.delete('website');
    var lines = [];
    data.forEach(function (v, k) { lines.push(k + ': ' + String(v).trim()); });
    var body = lines.join('\n');
    var to = atob(form.dataset.to);
    fallback.hidden = false;
    fallback.querySelector('textarea').value = body;
    status.textContent = 'Opening your email app...';
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(body);
  });
});
