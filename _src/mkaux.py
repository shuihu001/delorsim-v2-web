#!/usr/bin/env python3
"""Generate _selftest.html (inject selftest.js) and _shot.html (inject ?s= state switcher) from index.html."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / "_src"
html = (root / "index.html").read_text(encoding="utf-8")
assert html.count("</body>") == 1

st = (src / "selftest.js").read_text(encoding="utf-8")
assert "</script" not in st.lower()
selftest = html.replace("</body>", "<script>\n" + st + "\n</script>\n</body>")
(src / "_selftest.html").write_text(selftest, encoding="utf-8")

shot_js = r"""
(function(){
  const S = new URLSearchParams(location.search).get('s') || 'home';
  const q = new URLSearchParams(location.search);
  try{
    const TH = q.get('theme');
    if (TH && THEMES.get(TH)) { state.theme = TH; applyTheme(TH, false); }
    if (S === 'plan') { go('plan','card:PS-1223-001'); ACTS['plan-gen'](); }
    else if (S === 'plan2') {
      go('plan','card:PS-1223-001');
      state.planBrief = '突出送礼场景，语气自然一点，不要写未确认的价格';
      state.planAssets = [
        { id:'A-01', type:'fact', cat:'产品资料', name:'草莓奶油杯已确认卖点', kind:'text', text:'单杯 320g，奶油轻盈，当季草莓', time:'12-23 22:30' },
        { id:'A-02', type:'ref', cat:'竞品图片', name:'竞品参考图-01.jpg', kind:'image', src:'', time:'12-23 22:30' },
        { id:'A-03', type:'brand', cat:'视觉规范', name:'德罗心品牌视觉规范 v1', kind:'file', src:'', time:'12-23 22:30' }
      ];
      ACTS['plan-gen'](); ACTS['plan-confirm']();
    }
    else if (S === 'upload' || S === 'upload-text') {
      go('plan','card:PS-1223-001');
      ACTS['plan-asset-open'](null, S === 'upload' ? 'file' : 'text');
      if (S === 'upload') {
        ACTS['asset-type'](null, 'fact');
        state.assetDraft.files = [
          { name:'草莓奶油杯-实拍正面.jpg', type:'image/jpeg', size:1843200, src:IMG[1] },
          { name:'圣诞礼盒包装细节.png', type:'image/png', size:624640, src:IMG[0] }
        ];
        renderAssetFiles();
      }
    }
    else if (S === 'mnav') { go('plan'); ACTS['m-menu'](); }
    else if (S === 'studio') { go('studio','M-01'); }
    else if (S === 'studio2') {
      go('studio','M-01');
      state.assistInstr = '标题不够吸引人，请重新写；正文太像广告，改得自然一点';
      state.assistScope = 'whole';
      render();
    }
    else if (S === 'studio-preview') {
      go('studio','M-01');
      const cc = content('M-01');
      const dd = buildAiDraft(cc, '标题不够吸引人，请重新写；正文太像广告，改得自然一点', 'whole', null);
      dd.request = state.assistInstr = '标题不够吸引人，请重新写；正文太像广告，改得自然一点';
      dd.scope = 'whole';
      openAiPreview(cc, dd);
    }
    else if (S === 'review') { go('review','M-03'); }
    else if (S === 'retro') { go('retro','M-04'); }
    else if (S === 'valueB') { state.vtab='B'; go('value'); }
    else if (S === 'valueC') { state.vtab='C'; go('value'); }
    else if (S === 'valueD') { state.vtab='D'; go('value'); }
    else if (S === 'metric') { go('value'); ACTS['open-metric'](null,'opp_adopt'); }
    else if (S === 'revise') { go('studio'); ACTS['revise-open'](); }
    else if (S === 'revise-confirm') { go('studio'); ACTS['revise-open'](null,'M-04'); }
    else if (S === 'settings') { ACTS['open-settings'](); }
    else if (S === 'route') { go('topic','BP-1223-007'); ACTS['pick-route'](null,'BP-1223-007|A'); render(); ACTS['topic-claim'](null,'BP-1223-007'); render(); ACTS['route-confirm'](null,'BP-1223-007'); }
    else if (S === 'home') { state.page='home'; render(); }
    else if (S === 'home14') { state.page='home'; render(); ACTS['home-range'](null,'14'); }
    else if (S === 'home30') { state.page='home'; render(); ACTS['home-range'](null,'30'); }
    else if (S === 'homepick') { state.page='home'; render(); ACTS['home-range'](null,'14'); ACTS['home-keydate'](null,'12-31'); }
    else if (S === 'hometip') {
      state.page='home'; render();
      const lbl = document.querySelector('#heroLabels .hero-label:nth-child(2)');
      if (lbl) lbl.dispatchEvent(new MouseEvent('mouseenter'));
      const tip = document.getElementById('heroTip');
      if (tip && tip.hidden && HOME3D.mode === 'fallback'){
        // fallback: nudge via same public path
        lbl && lbl.dispatchEvent(new FocusEvent('focus'));
      }
    }
    else if (S === 'homepause') { state.page='home'; render(); ACTS['home-status'](); }
    else if (S === 'homebell') { state.page='home'; render(); ACTS['home-bell'](); }
    else if (S === 'homeuser') { state.page='home'; render(); ACTS['home-user'](); }
    else if (S === 'kpitip') { state.page='home'; render(); const c = document.querySelectorAll('#view .hkpi')[1]; if (c) c.classList.add('force-tip'); }
    else if (S === 'kpitip1') { state.page='home'; render(); const c = document.querySelectorAll('#view .hkpi')[0]; if (c) c.classList.add('force-tip'); }
    else if (S === 'kpihot') { ACTS['home-kpi'](null, 'trend'); }
    else if (S === 'kpisig') { ACTS['home-kpi'](null, 'signal'); }
    else if (S === 'kpipub') { ACTS['home-kpi'](null, 'published'); }
    else if (S === 'kpitask') { ACTS['home-kpi'](null, 'task'); }
    else if (S === 'themepicker') { state.page='home'; render(); ACTS['theme-open'](); }
    else if (S === 'night2sky') { state.page='home'; render(); ACTS['theme-set'](null,'night'); ACTS['theme-set'](null,'sky'); }
    else if (S === 'board') { state.poolView='board'; go('topics'); }
    else { go(S); }
  }catch(e){ document.title='ERR '+e.message; }
})();
"""
shot = html.replace(
    "</body>",
    '<style>*,*:before,*:after{animation:none!important;transition:none!important}.hkpi.force-tip .hkpi-tip{opacity:1!important;visibility:visible!important;transform:none!important}</style>\n<script>' + shot_js + "</script>\n</body>",
)
(src / "_shot.html").write_text(shot, encoding="utf-8")
print("wrote _selftest.html", len(selftest), "and _shot.html", len(shot))
