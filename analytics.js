// Google Analytics (GA4) + rastreio de origem da Hotmart.
// 1) GA4: visitas e cliques nos botões de compra (só no domínio publicado).
// 2) Hotmart: todo link pay.hotmart.com recebe src=<origem> e sck=<campanha>, para o relatório de vendas mostrar de onde veio cada compra.
// 3) PostHog (visitas, origem e funil até o clique em comprar): só liga se POSTHOG_KEY estiver preenchida e só no domínio publicado.
//    Origem vem de ?utm_source= (ou ?src=); sem isso, tenta o referrer (instagram, youtube...); senão "direto". Fica guardada na sessão.
(function () {
  var q = new URLSearchParams(location.search);
  var clean = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); };

  var origem = clean(q.get('utm_source') || q.get('src'));
  var campanha = clean(q.get('utm_campaign') || q.get('sck'));
  if (!origem && document.referrer) {
    try {
      var h = new URL(document.referrer).hostname;
      if (h !== location.hostname) {
        origem = /instagram/.test(h) ? 'instagram' : /youtube|youtu\.be/.test(h) ? 'youtube' : /facebook|fb\./.test(h) ? 'facebook' : /google/.test(h) ? 'google' : clean(h);
      }
    } catch (e) {}
  }
  try {
    if (origem) { sessionStorage.setItem('vdb_src', origem); if (campanha) sessionStorage.setItem('vdb_sck', campanha); }
    origem = sessionStorage.getItem('vdb_src') || 'direto';
    campanha = sessionStorage.getItem('vdb_sck') || '';
  } catch (e) { origem = origem || 'direto'; }

  function marca(link) {
    try {
      var u = new URL(link.href);
      if (u.hostname !== 'pay.hotmart.com') return;
      u.searchParams.set('src', origem);
      if (campanha) u.searchParams.set('sck', campanha);
      link.href = u.toString();
    } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[href*="pay.hotmart.com"]').forEach(marca);
  });

  // PostHog: cole aqui a chave pública do projeto (começa com phc_) e, se a conta for da Europa, troque POSTHOG_REGION por 'eu'.
  var POSTHOG_KEY = 'phc_uZpn2TDfZ4sArcRESuH3t3JbmY5nrXCtnQGekjXiKatm';
  var POSTHOG_REGION = 'us';
  function ligaPostHog() {
    if (!POSTHOG_KEY || !noAr) return;
    var host = 'https://' + POSTHOG_REGION + '.i.posthog.com';
    var sc = document.createElement('script');
    sc.async = true;
    sc.crossOrigin = 'anonymous';
    sc.src = 'https://' + POSTHOG_REGION + '-assets.i.posthog.com/static/array.js';
    sc.onload = function () {
      if (!window.posthog || !window.posthog.init) return;
      window.posthog.init(POSTHOG_KEY, { api_host: host, person_profiles: 'identified_only', disable_session_recording: true });
      window.posthog.register({ origem: origem, campanha: campanha });
    };
    document.head.appendChild(sc);
  }

  var PRODUCTS = { K108806973D: 'livro', M108807464M: 'baralho' };
  var noAr = /(^|\.)vivendodabiblia\.com\.br$/.test(location.hostname);
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href*="pay.hotmart.com"]');
    if (!link) return;
    marca(link); // garante a marca mesmo se o link foi trocado por script depois do carregamento
    if (!noAr) return;
    for (var code in PRODUCTS) {
      if (link.href.indexOf(code) !== -1) {
        var ev = 'comprar_' + PRODUCTS[code], dados = { pagina: location.pathname, origem: origem, campanha: campanha };
        if (window.gtag) gtag('event', ev, dados);
        if (window.posthog && window.posthog.capture) window.posthog.capture(ev, dados);
      }
    }
  }, true);

  if (!noAr) return;
  ligaPostHog();
  var ID = 'G-YDTJP3J4JF';
  var tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID);
})();
