// Google Analytics (GA4): page views and clicks on the buy buttons. Only runs on the live domain.
(function () {
  if (!/(^|\.)vivendodabiblia\.com\.br$/.test(location.hostname)) return;
  var ID = 'G-YDTJP3J4JF';
  var tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID);

  var PRODUCTS = { K108806973D: 'livro', M108807464M: 'baralho' };
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href*="pay.hotmart.com"]');
    if (!link) return;
    for (var code in PRODUCTS) {
      if (link.href.indexOf(code) !== -1) gtag('event', 'comprar_' + PRODUCTS[code], { pagina: location.pathname });
    }
  }, true);
})();
