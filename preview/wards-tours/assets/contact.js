/* Contact form. In this preview it writes the message and opens WhatsApp or the visitor's email app.
   At launch the same form posts to a mail service so it lands in the reservations inbox. */
(function () {
  var WT = window.WT, $ = WT.$, f = $('#cform'); if (!f) return;
  var q = new URLSearchParams(location.search);
  if (q.get('tour')) f.message.value = 'I would like to ask about the tour: ' + q.get('tour') + '.\n';
  f.addEventListener('click', function (e) {
    var b = e.target.closest('[data-send]'); if (!b) return;
    var err = $('#cform-err'), miss = [];
    if (!f.name.value.trim()) miss.push('your name');
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) miss.push('a valid email address');
    if (!f.message.value.trim()) miss.push('a message');
    if (miss.length) { err.textContent = 'Please add ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.'; err.hidden = false; (f.querySelector(':invalid') || f.name).focus(); return; }
    err.hidden = true;
    var s = WT.content.settings, msg = 'Hello Ward’s Tours,\n\n' + f.message.value.trim() + '\n\nAbout: ' + f.topic.value + '\nName: ' + f.name.value.trim() + '\nEmail: ' + f.email.value.trim() + (f.phone.value.trim() ? '\nPhone: ' + f.phone.value.trim() : '');
    if (b.dataset.send === 'wa') window.open(s.whatsapp + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    else location.href = 'mailto:' + s.email + '?subject=' + encodeURIComponent('Website enquiry: ' + f.topic.value) + '&body=' + encodeURIComponent(msg);
    WT.toast('Your message is ready. Press send in ' + (b.dataset.send === 'wa' ? 'WhatsApp' : 'your email app') + '.');
  });
})();
