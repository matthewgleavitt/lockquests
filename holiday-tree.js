/* Seasonal: a small glowing snowman in the site header, next to the nav.
   Click it, enter the combination from the holiday card, and the Krampus
   card opens.

   It lives in .header-right (not a fixed corner button) so it stays
   visible on mobile too, where .nav is hidden and the fixed bottom nav
   would otherwise cover a floating corner icon.

   The code is stored as a salted hash rather than in the clear, so the page
   source does not simply hand it over. Four digits are brute-forceable in a
   blink, so this is decoration, not security.

   To retire this in January: delete the <script src="holiday-tree.js"> line
   from index.html. Nothing else references it. */
(function () {
    var CODE_HASH = '0f9a173a4f00182d';          // sha256('lq2026:1205'), first 16 hex
    var KEY = 'lq-krampus-v1';
    var ART = 'sitemedia/holiday/krampus.svg';

    var css = ''
      + '.xmas-tree{order:-1;flex:0 0 auto;width:40px;height:48px;'
      +   'border:0;background:none;cursor:pointer;padding:0;margin-right:4px;'
      +   'filter:drop-shadow(0 0 7px rgba(255,255,255,.9)) drop-shadow(0 0 14px rgba(173,216,255,.7));'
      +   'animation:xmasGlow 2.6s ease-in-out infinite}'
      + '.xmas-tree:hover{transform:translateY(-2px)}'
      + '.xmas-tree{transition:transform .2s}'
      + '@keyframes xmasGlow{0%,100%{filter:drop-shadow(0 0 7px rgba(255,255,255,.9)) drop-shadow(0 0 14px rgba(173,216,255,.7))}'
      +   '50%{filter:drop-shadow(0 0 11px rgba(255,255,255,1)) drop-shadow(0 0 20px rgba(173,216,255,.95))}}'
      + '@media (max-width:768px){.xmas-tree{width:34px;height:41px;margin-right:2px}}'
      + '.kr-wrap{position:fixed;inset:0;z-index:1200;background:rgba(12,10,20,.82);'
      +   'display:none;align-items:flex-start;justify-content:center;overflow-y:auto;padding:24px 16px}'
      + '.kr-wrap.open{display:flex}'
      + '.kr-box{background:#1b1826;color:#efeaf7;max-width:460px;width:100%;border-radius:14px;'
      +   'overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.6);margin:auto}'
      + '.kr-box img{display:block;width:100%}'
      + '.kr-pad{padding:20px 22px 24px}'
      + '.kr-pad h2{font-family:"Bebas Neue",Impact,sans-serif;font-size:1.9rem;letter-spacing:2px;'
      +   'line-height:1;color:#e8c979;margin-bottom:4px}'
      + '.kr-pad .date{font-size:.82rem;letter-spacing:2px;text-transform:uppercase;color:#9b93b4;margin-bottom:14px}'
      + '.kr-pad p{font-size:.95rem;line-height:1.55;margin-bottom:10px;color:#ded8ec}'
      + '.kr-sign{font-family:"Bebas Neue",Impact,sans-serif;letter-spacing:1.5px;font-size:1.1rem;color:#e8c979}'
      + '.kr-open{font-family:"Bebas Neue",Impact,sans-serif;letter-spacing:1.5px;font-size:1.25rem;color:#e8c979;text-align:center;margin:16px 0 10px}'
      + '.kr-gate{padding:22px}'
      + '.kr-gate h2{font-family:"Bebas Neue",Impact,sans-serif;font-size:1.6rem;letter-spacing:1.5px;'
      +   'color:#e8c979;line-height:1.05;margin-bottom:6px}'
      + '.kr-gate p{font-size:.92rem;color:#c7c0da;margin-bottom:14px}'
      + '.kr-row{display:flex;gap:9px}'
      + '.kr-row input{flex:1 1 auto;min-width:0;font:inherit;font-size:1.25rem;letter-spacing:7px;'
      +   'text-align:center;padding:11px 10px;border-radius:9px;border:1px solid #4a4260;'
      +   'background:#13111c;color:#fff}'
      + '.kr-row input:focus{outline:2px solid #e8c979;outline-offset:1px}'
      + '.kr-row button{flex:0 0 auto;font:inherit;font-weight:700;border:0;border-radius:9px;'
      +   'padding:11px 18px;background:#e8c979;color:#241f16;cursor:pointer}'
      + '.kr-miss{display:none;color:#e58b8b;font-size:.85rem;margin-top:9px}'
      + '.kr-gate.miss .kr-miss{display:block}'
      + '.kr-close{position:absolute;top:14px;right:16px;z-index:2;background:rgba(0,0,0,.45);'
      +   'color:#fff;border:0;border-radius:50%;width:34px;height:34px;font-size:19px;cursor:pointer;line-height:1}'
      + '@media (prefers-reduced-motion:reduce){.xmas-tree{transition:none;animation:none;'
      +   'filter:drop-shadow(0 0 14px rgba(255,255,255,.9)) drop-shadow(0 0 24px rgba(173,216,255,.75)) drop-shadow(0 3px 6px rgba(0,0,0,.35))}}';

    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var tree = document.createElement('button');
    tree.className = 'xmas-tree';
    tree.type = 'button';
    tree.setAttribute('aria-label', 'Open the holiday card');
    tree.title = 'Holiday card';
    tree.innerHTML =
      '<svg viewBox="0 0 72 86" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="36" cy="81" rx="19" ry="3.4" fill="#9fd1ff" opacity=".3"/>' +
        '<circle cx="36" cy="66" r="17" fill="#fcfdff"/>' +
        '<circle cx="36" cy="40" r="13" fill="#fcfdff"/>' +
        '<circle cx="36" cy="18" r="9.5" fill="#fcfdff"/>' +
        '<path d="M24 36 Q12 29 5 32 Q11 33 15 37" fill="none" stroke="#7a5637" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M15 37 L9 34 M15 37 L10 40" stroke="#7a5637" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M48 36 Q60 29 67 32 Q61 33 57 37" fill="none" stroke="#7a5637" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M57 37 L63 34 M57 37 L62 40" stroke="#7a5637" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M26.5 29 Q36 35 45.5 29 L45.5 24 Q36 29 26.5 24 Z" fill="#c23b3b"/>' +
        '<path d="M43 28 L51 33 Q52.5 33.6 52 35 Q51.4 36.3 50 35.8 L42.5 32.5 Z" fill="#a52f2f"/>' +
        '<path d="M27 9.5 L45 9.5 L42 1 L30 1 Z" fill="#1f2128"/>' +
        '<ellipse cx="36" cy="10" rx="12.5" ry="2.4" fill="#1f2128"/>' +
        '<circle cx="31.5" cy="4.8" r="1.1" fill="#3a3d47"/>' +
        '<circle cx="32.5" cy="16" r="1.35" fill="#262626"/>' +
        '<circle cx="39.5" cy="16" r="1.35" fill="#262626"/>' +
        '<circle cx="29" cy="20.5" r="2.1" fill="#ffb3b8" opacity=".55"/>' +
        '<circle cx="43" cy="20.5" r="2.1" fill="#ffb3b8" opacity=".55"/>' +
        '<path d="M36 18.5 L45.5 20.3 L36 21.6 Z" fill="#ff9142"/>' +
        '<path d="M31 24.5 Q36 27.3 41 24.5" fill="none" stroke="#262626" stroke-width="1.15" stroke-linecap="round"/>' +
        '<circle cx="36" cy="35.5" r="1.3" fill="#2d2d2d"/>' +
        '<circle cx="36" cy="40" r="1.3" fill="#2d2d2d"/>' +
        '<circle cx="36" cy="44.5" r="1.3" fill="#2d2d2d"/>' +
      '</svg>';
    var headerRight = document.querySelector('.header-right');
    if (headerRight) {
        headerRight.insertBefore(tree, headerRight.firstChild);
    } else {
        document.body.appendChild(tree);
    }

    var wrap = document.createElement('div');
    wrap.className = 'kr-wrap';
    wrap.innerHTML =
      '<div class="kr-box" style="position:relative">' +
        '<button class="kr-close" type="button" aria-label="Close">&times;</button>' +
        '<div class="kr-gate" id="krGate">' +
          '<h2>Something Is Waiting Out There</h2>' +
          '<p>You found the snowman. Now you need the four digits from the card.</p>' +
          '<div class="kr-row">' +
            '<input id="krCode" type="text" inputmode="numeric" maxlength="4" ' +
                   'autocomplete="off" placeholder="0000" aria-label="Four digit code">' +
            '<button type="button" id="krGo">Open</button>' +
          '</div>' +
          '<p class="kr-miss">Not quite. Check your answers again.</p>' +
        '</div>' +
        '<div id="krCard" hidden>' +
          '<img src="' + ART + '" alt="Krampus in a snowy pine wood under a full moon">' +
          '<div class="kr-pad">' +
            '<h2>Krampusnacht</h2>' +
            '<p class="date">The Fifth of December</p>' +
            '<p>Everyone else spends December waiting on the one who brings presents. ' +
               'We have always been more interested in the other one.</p>' +
            '<p>He keeps a list too. He checks it twice. He has read yours, and the ' +
               'verdict is that you are fine &mdash; mostly, narrowly, on a technicality.</p>' +
            '<p>So no chains this year, no sack, no cold walk into the pines. ' +
               'Just the treat, the snowman, and the warm end of winter.</p>' +
            '<p class="kr-open"><b>YOU CAN NOW OPEN YOUR ENVELOPE.</b></p>' +
            '<p class="kr-sign">Happy holidays from the Lock Quest Monsters</p>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);

    var gate = wrap.querySelector('#krGate');
    var card = wrap.querySelector('#krCard');
    var input = wrap.querySelector('#krCode');

    function unlocked() {
        try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
    }
    function remember() {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
    }
    function show() {
        gate.hidden = true;
        card.hidden = false;
    }
    if (unlocked()) show();

    function open() {
        wrap.classList.add('open');
        if (!card.hidden) return;
        setTimeout(function () { input.focus(); }, 60);
    }
    function close() { wrap.classList.remove('open'); }

    async function check() {
        var v = (input.value || '').replace(/[^0-9a-z]/gi, '').toUpperCase();
        if (!v) return;
        var hex;
        try {
            var buf = new TextEncoder().encode('lq2026:' + v);
            var out = await crypto.subtle.digest('SHA-256', buf);
            hex = Array.prototype.map
                .call(new Uint8Array(out), function (b) { return b.toString(16).padStart(2, '0'); })
                .join('').slice(0, 16);
        } catch (e) {
            gate.querySelector('.kr-miss').textContent =
                'This needs https. Open lockquests.com rather than a local file.';
            gate.classList.add('miss');
            return;
        }
        if (hex === CODE_HASH) { remember(); show(); }
        else { gate.classList.add('miss'); }
    }

    tree.addEventListener('click', open);
    wrap.querySelector('.kr-close').addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && wrap.classList.contains('open')) close();
    });
    wrap.querySelector('#krGo').addEventListener('click', check);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); check(); }
    });
    input.addEventListener('input', function () { gate.classList.remove('miss'); });
})();
