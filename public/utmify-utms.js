/* Only the new UTMs tag uses this no-banner gate; existing pixels are unchanged. */
(function () {
  'use strict';
  var restricted = 'AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA'.split(',');
  var countries = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');

  function optedOut() {
    if (navigator.globalPrivacyControl === true) return true;
    try {
      var answer = JSON.parse(localStorage.getItem('cookie_consent_advertising') || 'null');
      return (answer && answer.choice === 'denied') || localStorage.getItem('cookie_consent') === 'denied';
    } catch (_) {
      // Unreadable privacy preferences never authorize this new tag.
      return true;
    }
  }

  async function install() {
    if (optedOut()) return;
    try {
      var response = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(2000), cache: 'no-store', redirect: 'error' });
      if (!response.ok || response.redirected) return;
      var trace = await response.text();
      if ((trace.match(/^h=/gm) || []).length !== 1 || (trace.match(/^loc=/gm) || []).length !== 1) return;
      var host = trace.match(/^h=(.+)$/m);
      var country = trace.match(/^loc=([A-Z0-9]{2})$/m);
      if (!host || host[1].trim().toLowerCase().replace(/:\d+$/, '') !== location.hostname) return;
      if (!country || !countries.includes(country[1]) || restricted.includes(country[1])) return;
      // Re-read after the asynchronous lookup so a pending refusal takes effect.
      if (optedOut()) return;

      // The landing page lives in a same-origin iframe. Expose only campaign
      // parameters, never arbitrary parent query fields, to the supplied tag.
      if (window.parent !== window) {
        var parentParams = new URLSearchParams(window.parent.location.search);
        var current = new URL(location.href);
        parentParams.forEach(function (value, key) {
          if (/^utm_(source|medium|campaign|term|content|id)$/.test(key)) current.searchParams.set(key, value);
        });
        history.replaceState(history.state, '', current.href);
      }

      var script = document.createElement('script');
      script.src = 'https://cdn.utmify.com.br/scripts/utms/latest.js';
      script.async = true;
      script.defer = true;
      script.setAttribute('data-utmify-prevent-xcod-sck', '');
      script.setAttribute('data-utmify-prevent-subids', '');
      document.head.appendChild(script);
    } catch (_) {
      // Timeout, proxy mismatch or failed location lookup: leave tracking off.
    }
  }
  void install();
})();