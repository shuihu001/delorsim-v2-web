/* ============================================================
   首页 · 沉浸式 3D AI 市场感知中枢（Three.js r149 内联，rAF 驱动）
   - 大型半透明玻璃星核：物理折射 / 反射 + 体积光着色器 + 内部能量纹理与数据流
   - 3 条真 3D 立体椭圆轨道：TubeGeometry + 流动光脉冲 + 前后遮挡
   - 6 个市场信号节点：热度定尺寸 / 呼吸 / 与星核及轨道的流动连线
   - 鼠标视差、阻尼拖动旋转、悬停依据浮层、点击直达爆点或情报总览
   - WebGL 不可用或上下文丢失时自动降级为静态玻璃星图
   ============================================================ */
const HOME3D = (function(){
  const FOV = 34, CAM_D = 5.6, ORB_R = 1.42;
  const SLOTS = [
    { theta: 0.189, phi: 0.378, r: 2.57 },
    { theta: 0.440, phi: 0.607, r: 2.29 },
    { theta: 0.201, phi: -0.090, r: 2.56 },
    { theta: 2.678, phi: 0.220, r: 2.52 },
    { theta: 2.865, phi: -0.372, r: 2.62 },
    { theta: 0.767, phi: -0.588, r: 2.25 }
  ];
  const EDGES = [[0, 1], [1, 2], [2, 5], [3, 4], [4, 0], [5, 3]];

  let mode = null, hero = null, host = null, labels = [], nodeTopics = [];
  let ac = null, ro = null, raf = 0, renderer = null, scene = null, camera = null;
  let parallaxG = null, root = null, orb = null, nodesGroup = null;
  let logo = null, logoGlow = null, halo = null, coreMat = null, glassMat = null, corePick = null, raycaster = null;
  let nodes = [], orbits = [], links = [], sparkles = null, dust = null, plat = null;
  let clockT = 0, paused = false, reduced = false;
  let W = 0, H = 0, visH = 0, cxFrac = 0.66, orbPx = 180;
  let dragging = false, moved = false, downX = 0, downY = 0, lastX = 0, lastY = 0;
  let tRotY = 0, tRotX = 0, cRotY = 0, cRotX = 0;
  let pTargetX = 0, pTargetY = 0, pX = 0, pY = 0;
  let hover = -1, coreHover = false, lastT = 0;
  let envRT = null, envTex = null, pmrem = null;

  function hasWebGL(){
    try {
      if (!window.THREE || !window.WebGLRenderingContext) return false;
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (e){ return false; }
  }

  function refreshStatus(){
    const pill = document.querySelector('.ht-status');
    if (!pill) return;
    const tx = pill.querySelector('span');
    if (mode === 'fallback'){
      pill.classList.add('bad'); pill.classList.remove('pause');
      if (tx) tx.textContent = 'AI 感知异常 · 降级显示';
      pill.title = '当前浏览器 WebGL 不可用，已切换为静态降级星图';
    } else {
      pill.classList.remove('bad');
      const pz = !!(state && state.aiPaused);
      pill.classList.toggle('pause', pz);
      if (tx) tx.textContent = pz ? 'AI 感知已暂停' : 'AI 感知运行中';
      pill.title = '点击暂停 / 恢复星图动态';
    }
  }

  /* ---------- tooltip ---------- */
  function hideTip(){ const tip = document.getElementById('heroTip'); if (tip) tip.hidden = true; }
  function positionTip(tip, px, py, anchorEl){
    if (!hero) return;
    const hr = hero.getBoundingClientRect();
    if (anchorEl){
      const r = anchorEl.getBoundingClientRect();
      px = r.left - hr.left + r.width / 2; py = r.top - hr.top + r.height / 2;
    }
    if (px == null || isNaN(px)) { px = hr.width * 0.62; py = hr.height * 0.42; }
    if (py == null || isNaN(py)) py = hr.height * 0.42;
    const tw = tip.offsetWidth || 268, th = tip.offsetHeight || 118;
    let left = px + 18; if (left + tw > hr.width - 8) left = px - tw - 18;
    left = Math.max(8, Math.min(Math.max(8, hr.width - tw - 8), left));
    let top = py - th - 14; if (top < 8) top = py + 20;
    top = Math.max(8, Math.min(Math.max(8, hr.height - th - 8), top));
    tip.style.left = left.toFixed(0) + 'px'; tip.style.top = top.toFixed(0) + 'px';
  }
  function setNodeHover(i, px, py, anchorEl){
    const changed = hover !== i || coreHover;
    hover = i; coreHover = false;
    labels.forEach((el, k) => el.classList.toggle('on', k === i));
    if (host && mode === 'webgl') host.style.cursor = dragging ? 'grabbing' : (i >= 0 ? 'pointer' : 'grab');
    const tip = document.getElementById('heroTip');
    if (i < 0 || !tip || !hero) { if (tip) tip.hidden = true; return; }
    const t = nodeTopics[i]; if (!t) { tip.hidden = true; return; }
    if (changed || tip.hidden || !tip.innerHTML) tip.innerHTML = homeTipHTML(t);
    tip.hidden = false;
    positionTip(tip, px, py, anchorEl);
  }
  function setCoreHover(px, py){
    const changed = !coreHover || hover !== -1;
    hover = -1; coreHover = true;
    labels.forEach(el => el.classList.remove('on'));
    if (host && mode === 'webgl') host.style.cursor = dragging ? 'grabbing' : 'pointer';
    const tip = document.getElementById('heroTip'); if (!tip || !hero) return;
    if (changed || tip.hidden) tip.innerHTML = '<div class="ht-tip-k"><i style="background:#2A6C9F"></i>今日市场感知星核</div><b>点击进入市场情报总览</b><p>查看爆点池与信号池：所有节点都能追溯到公开信号来源。</p><small>市场情报与爆点 →</small>';
    tip.hidden = false;
    positionTip(tip, px, py);
  }
  function clearHover(){
    if (hover === -1 && !coreHover) return;
    hover = -1; coreHover = false;
    labels.forEach(el => el.classList.remove('on'));
    if (host) host.style.cursor = 'grab';
    hideTip();
  }
  function bindLabels(){
    labels.forEach((el, i) => {
      el.addEventListener('mouseenter', () => { if (!dragging) setNodeHover(i, null, null, el); }, { signal: ac.signal });
      el.addEventListener('mouseleave', () => { if (hover === i && !dragging) clearHover(); }, { signal: ac.signal });
      el.addEventListener('focus', () => { if (!dragging) setNodeHover(i, null, null, el); }, { signal: ac.signal });
      el.addEventListener('blur', () => { if (hover === i) clearHover(); }, { signal: ac.signal });
    });
  }

  /* ---------- textures & environment ---------- */
  function radialTexture(stops, size){
    const n = size || 128;
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(s => gr.addColorStop(s[0], s[1]));
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
    const t = new THREE.CanvasTexture(c);
    if ('encoding' in t) t.encoding = THREE.sRGBEncoding;
    return t;
  }
  function envTexture(){
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#FFFFFF');
    sky.addColorStop(0.28, '#EAF4FF');
    sky.addColorStop(0.52, '#BBD8F5');
    sky.addColorStop(0.72, '#8FBCE8');
    sky.addColorStop(1, '#4B82B8');
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
    // 柔光棚反射条
    const softbox = (x, y, w, h, a) => {
      const gr = g.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.65);
      gr.addColorStop(0, 'rgba(255,255,255,' + a + ')');
      gr.addColorStop(0.55, 'rgba(240,249,255,' + (a * 0.45) + ')');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - w * 0.4, y - h * 0.4, w * 1.8, h * 1.8);
    };
    softbox(160, 40, 260, 150, 0.98);
    softbox(700, 70, 210, 120, 0.85);
    softbox(420, 280, 320, 70, 0.55);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    if ('encoding' in t) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function layout(){
    if (!camera) return;
    visH = 2 * CAM_D * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const visW = visH * (W / H);
    const small = W < 520;
    cxFrac = small ? 0.5 : (W < 760 ? 0.65 : 0.67);
    if (root) {
      root.scale.setScalar(small ? 0.70 : 1);
      root.position.set((cxFrac - 0.5) * visW, small ? -0.42 : 0.06, 0);
    }
    orbPx = ORB_R * (H / visH) * (small ? 0.70 : 1.02);
  }
  function resize(){
    if (!renderer || !host || !camera || !root) return;
    W = host.clientWidth || 900; H = host.clientHeight || 460;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    layout();
  }

  function buildScene(){
    const SC = THEMES.get(HOME_THEME).scene;
    const v3 = a => 'vec3(' + a[0] + ', ' + a[1] + ', ' + a[2] + ')';
    host = hero.querySelector('#heroStage');
    if (!host) throw new Error('no stage');
    W = host.clientWidth || 900; H = host.clientHeight || 460;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no webgl context');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
    if ('toneMapping' in renderer) { renderer.toneMapping = THREE.NoToneMapping; }
    host.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    envTex = envTexture();
    if (THREE.PMREMGenerator){
      pmrem = new THREE.PMREMGenerator(renderer);
      try { envRT = pmrem.fromEquirectangular(envTex); scene.environment = envRT.texture; } catch (e){}
      try { pmrem.dispose(); } catch (e){}
    }
    camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 100);
    camera.position.set(0, 0.28, CAM_D);
    camera.lookAt(0, 0, 0);
    raycaster = new THREE.Raycaster();

    visH = 2 * CAM_D * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    parallaxG = new THREE.Group(); scene.add(parallaxG);
    root = new THREE.Group();
    parallaxG.add(root);
    layout();

    // 场景灯光（辅助环境反射与节点高光）
    scene.add(new THREE.AmbientLight(SC.ambient, 0.48));
    const key = new THREE.DirectionalLight(SC.key, 0.85); key.position.set(-3.5, 4.5, 5.0); scene.add(key);
    const rimL = new THREE.DirectionalLight(SC.rimLight, 0.50); rimL.position.set(4.0, -1.5, -3.0); scene.add(rimL);

    const glowSoft = radialTexture([[0, 'rgba(255,255,255,1)'], [0.22, 'rgba(220,240,255,.80)'], [0.55, 'rgba(138,190,245,.34)'], [1, 'rgba(120,180,255,0)']]);
    const glowWhite = radialTexture([[0, 'rgba(255,255,255,1)'], [0.34, 'rgba(236,247,255,.62)'], [1, 'rgba(200,226,255,0)']]);
    const glowBlue = radialTexture([[0, 'rgba(235,246,255,.95)'], [0.34, 'rgba(146,196,248,.58)'], [0.68, 'rgba(92,150,220,.18)'], [1, 'rgba(80,140,220,0)']]);
    const glowGold = radialTexture([[0, 'rgba(255,250,235,1)'], [0.28, 'rgba(246,220,160,.72)'], [0.62, 'rgba(224,186,112,.22)'], [1, 'rgba(224,186,112,0)']]);
    /* 体积光与远景光晕 */
    halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSoft, color: SC.halo, transparent: true, opacity: 0.14, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(5.8, 5.8, 1); halo.position.set(0, 0.04, -1.6); halo.renderOrder = 0; root.add(halo);
    /* 星核：内层体积能量球（不透明，供外层玻璃折射） */
    orb = new THREE.Group(); root.add(orb);
    coreMat = new THREE.ShaderMaterial({
      transparent: false, depthWrite: true,
      uniforms: { uTime: { value: 0 }, uDeep: { value: new THREE.Vector3().fromArray(SC.deep) }, uMid: { value: new THREE.Vector3().fromArray(SC.mid) }, uIce: { value: new THREE.Vector3().fromArray(SC.ice) }, uCaust: { value: new THREE.Vector3().fromArray(SC.caust) }, uBand: { value: new THREE.Vector3().fromArray(SC.band) }, uFres: { value: new THREE.Vector3().fromArray(SC.fres) } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          vP = position;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uIce; uniform vec3 uCaust; uniform vec3 uBand; uniform vec3 uFres; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          vec3 p = normalize(vP);
          float h = clamp(p.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 deep = uDeep;
          vec3 mid  = uMid;
          vec3 ice  = uIce;
          vec3 col = mix(deep, mid, smoothstep(0.04, 0.68, h));
          col = mix(col, ice, smoothstep(0.60, 1.0, h) * 0.72);
          // 内部能量纹理与缓慢流动的数据带
          float sw = sin(p.x * 4.2 + p.z * 3.1 + uTime * 0.34) * 0.5 + 0.5;
          float sw2 = sin(p.y * 7.5 - p.x * 3.0 - uTime * 0.22) * 0.5 + 0.5;
          float caust = pow(sw * sw2, 2.2);
          col += uCaust * caust * 0.28;
          float band = pow(sin(p.y * 5.2 + uTime * 0.28 + p.z * 1.4) * 0.5 + 0.5, 5.0);
          col += uBand * band * 0.18;
          vec3 N = normalize(vN), V = normalize(vV);
          float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.2);
          col += uFres * fres * 0.30;
          // 上左柔光，下右深海阴影，增强体积明暗
          float lit = clamp(dot(N, normalize(vec3(-0.55, 0.72, 0.42))) * 0.5 + 0.5, 0.0, 1.0);
          col *= 0.72 + 0.38 * lit;
          gl_FragColor = vec4(col, 1.0);
        }`
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(ORB_R * 0.93, 64, 48), coreMat);
    core.renderOrder = 1; orb.add(core);

    /* 外层真实玻璃壳：物理折射 + 反射 + 清漆高光 */
    glassMat = new THREE.MeshPhysicalMaterial({
      color: SC.glass, metalness: 0.0, roughness: 0.035,
      transmission: 0.96, thickness: 1.35, ior: 1.45,
      clearcoat: 1.0, clearcoatRoughness: 0.03,
      reflectivity: 0.90, envMapIntensity: 0.95,
      transparent: false, side: THREE.FrontSide
    });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(ORB_R, 64, 48), glassMat);
    glass.renderOrder = 2; orb.add(glass);

    /* 菲涅尔边缘与镜面高光层 */
    const rimMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
      uniforms: { uRim: { value: new THREE.Vector3().fromArray(SC.rim) } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          vP = position;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uRim; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          vec3 N = normalize(vN), V = normalize(vV);
          float f = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.7);
          vec3 L = normalize(vec3(-0.62, 0.70, 0.52));
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 42.0);
          float crescent = pow(max(dot(N, normalize(vec3(-0.72, 0.56, 0.22))), 0.0), 8.0) * f * 1.4;
          float a = f * 0.40 + spec * 0.42 + crescent * 0.22;
          vec3 col = mix(uRim, vec3(1.0), clamp(spec + f * 0.55, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(a, 0.0, 0.92));
        }`
    });
    const rim = new THREE.Mesh(new THREE.SphereGeometry(ORB_R * 1.014, 64, 48), rimMat);
    rim.renderOrder = 6; orb.add(rim);

    /* 玻璃厚度暗边（背面菲涅尔，增强球体体积与明暗层次） */
    const thickMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.BackSide,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - clamp(dot(-vN, vV), 0.0, 1.0), 1.8); gl_FragColor = vec4(0.06, 0.22, 0.44, f * 0.42); }`
    });
    const thick = new THREE.Mesh(new THREE.SphereGeometry(ORB_R * 1.005, 48, 36), thickMat);
    thick.renderOrder = 5; orb.add(thick);

    /* 左上方玻璃镜面弧光（产品级高光，非魔法光斑） */
    const arc = new THREE.Mesh(new THREE.TorusGeometry(ORB_R * 0.985, 0.009, 8, 90, Math.PI * 0.72),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending }));
    arc.rotation.set(0.18, 0.0, 2.12); arc.renderOrder = 8; orb.add(arc);

    /* 内部细密结构环（体现自转与空间纵深） */
    [[0.74, 0.70, -0.35], [0.96, -0.52, 0.42], [0.58, 1.05, 0.18]].forEach((d, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(d[0], 0.0065, 6, 120),
        new THREE.MeshBasicMaterial({ color: SC.orbit, transparent: true, opacity: i === 0 ? 0.42 : 0.26, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      ring.rotation.set(d[1], d[2], i * 0.6); ring.renderOrder = 4; orb.add(ring);
    });

    /* 点击星核的透明拾取体 */
    corePick = new THREE.Mesh(new THREE.SphereGeometry(ORB_R * 1.03, 20, 14), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    corePick.userData.core = true; orb.add(corePick);

    /* 球内微细粒子 */
    const SP = 280; const spPos = new Float32Array(SP * 3);
    for (let i = 0; i < SP; i++){
      const r = Math.cbrt(Math.random()) * 0.90, th = Math.random() * Math.PI * 2, ph = Math.acos(THREE.MathUtils.randFloatSpread(2));
      spPos[i * 3] = r * Math.sin(ph) * Math.cos(th); spPos[i * 3 + 1] = r * Math.cos(ph); spPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ map: glowWhite, color: SC.sparkle, size: 0.052, transparent: true, opacity: 0.72, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    sparkles.renderOrder = 5; orb.add(sparkles);

    /* 球外空间微尘（远近景层次 + 视差） */
    const DP = 90; const dPos = new Float32Array(DP * 3);
    for (let i = 0; i < DP; i++){
      const r = 1.85 + Math.random() * 2.0;
      const th = Math.random() * Math.PI * 2;
      dPos[i * 3] = Math.cos(th) * r;
      dPos[i * 3 + 1] = THREE.MathUtils.randFloatSpread(3.4);
      dPos[i * 3 + 2] = Math.sin(th) * r - 0.6;
    }
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: glowWhite, color: SC.dust, size: 0.075, transparent: true, opacity: 0.52, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    dust.renderOrder = 3; parallaxG.add(dust);

    /* 球内玻璃高光 */
    const hl1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowWhite, color: 0xFFFFFF, transparent: true, opacity: 0.14, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    hl1.scale.set(0.50, 0.50, 1); hl1.position.set(-1.22, 1.02, 0.62); hl1.renderOrder = 7; orb.add(hl1);
    const hl2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowWhite, color: 0xFFFFFF, transparent: true, opacity: 0.24, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    hl2.scale.set(0.14, 0.14, 1); hl2.position.set(-1.28, 1.08, 0.62); hl2.renderOrder = 8; orb.add(hl2);

    /* 品牌 Logo：去底提取银白标识，柔光蚀刻在球体内层（无硬边圆盘/白环） */
    const logoMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.96, depthTest: false, depthWrite: false, toneMapped: false });
    logo = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.80), logoMat);
    logo.position.set(0, 0.03, 0.30); logo.renderOrder = 5; root.add(logo);
    /* 深海蓝柔晕：让银白标识从球体内部自然浮出，无硬边圆盘 */
    const deepGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture(SC.deepGlow), transparent: true, opacity: 0.62, depthTest: false, depthWrite: false }));
    deepGlow.scale.set(1.36, 1.36, 1); deepGlow.position.set(0, 0.03, 0.20); deepGlow.renderOrder = 3; root.add(deepGlow);
    logoGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowWhite, color: SC.logoGlow, transparent: true, opacity: 0.12, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    logoGlow.scale.set(1.32, 1.32, 1); logoGlow.position.set(0, 0.03, 0.22); logoGlow.renderOrder = 4; root.add(logoGlow);
    const img = new Image();
    img.onload = function(){
      try {
        const c = document.createElement('canvas'); c.width = c.height = 256;
        const g = c.getContext('2d');
        g.clearRect(0, 0, 256, 256);
        g.drawImage(img, 0, 0, 256, 256);
        const id = g.getImageData(0, 0, 256, 256), d = id.data;
        // 晴空蓝底 (#8AB7E3) 转为透明，仅保留白色品牌标识并平滑边缘
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.sqrt((d[i]-138)*(d[i]-138) + (d[i+1]-183)*(d[i+1]-183) + (d[i+2]-227)*(d[i+2]-227));
          d[i+3] = Math.round(Math.max(0, Math.min(1, (dist - 16) / 96)) * 255);
        }
        g.putImageData(id, 0, 0);
        g.globalCompositeOperation = 'source-in';
        const fill = g.createLinearGradient(56, 36, 200, 220);
        fill.addColorStop(0, '#FFFFFF'); fill.addColorStop(0.55, '#F4FAFF'); fill.addColorStop(1, '#D4EAFC');
        g.fillStyle = fill; g.fillRect(0, 0, 256, 256);
        g.globalCompositeOperation = 'destination-over';
        g.shadowColor = 'rgba(255,255,255,.55)'; g.shadowBlur = 14;
        g.globalCompositeOperation = 'source-over';
        const tex = new THREE.CanvasTexture(c); if ('encoding' in tex) tex.encoding = THREE.sRGBEncoding;
        logoMat.map = tex; logoMat.needsUpdate = true;
      } catch (e){}
    };
    img.src = '__IMG_LOGO__';

    /* 悬浮平台与下方光影 */
    plat = new THREE.Group(); plat.position.y = -1.72; root.add(plat);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.25), new THREE.MeshBasicMaterial({ map: radialTexture(SC.platShadow), transparent: true, opacity: 0.68, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.02; shadow.renderOrder = 0; plat.add(shadow);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 6.0), new THREE.MeshBasicMaterial({ map: radialTexture(SC.platDisc), transparent: true, opacity: 0.42, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    disc.rotation.x = -Math.PI / 2; disc.renderOrder = 1; plat.add(disc);
    [[1.62, 0.011, 0.72, SC.platRings[0]], [2.16, 0.008, 0.42, SC.platRings[1]], [2.66, 0.006, 0.22, SC.platRings[2]]].forEach(r => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r[0], r[1], 6, 160), new THREE.MeshBasicMaterial({ color: r[3], transparent: true, opacity: r[2], depthWrite: false, blending: THREE.AdditiveBlending }));
      ring.rotation.x = Math.PI / 2; ring.renderOrder = 3; plat.add(ring);
    });

    /* 3 条真 3D 立体椭圆轨道：管道 + 流动光脉冲 + 运行光珠（与玻璃球产生真实前后遮挡） */
    const orbitDefs = [
      { a: 2.88, b: 1.02, rot: [1.16, 0.18, 0.30], y: 0.10, color: SC.orbitPulse, opacity: 0.72, phase: 0.10, pearls: [{ speed: 0.24, phase: 0.4 }, { speed: -0.18, phase: 3.2 }] },
      { a: 2.52, b: 0.86, rot: [1.34, -0.24, -0.50], y: -0.02, color: SC.orbit, opacity: 0.44, phase: 0.48, pearls: [{ speed: -0.30, phase: 1.7 }] },
      { a: 3.16, b: 1.14, rot: [1.02, 0.08, 0.12], y: -0.14, color: SC.orbit, opacity: 0.26, phase: 0.76, pearls: [{ speed: 0.16, phase: 4.5 }] }
    ];
    orbitDefs.forEach(d => {
      const g = new THREE.Group(); g.position.y = d.y; g.rotation.set(d.rot[0], d.rot[1], d.rot[2]); root.add(g);
      const pts = [];
      for (let i = 0; i < 120; i++){
        const a = i / 120 * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * d.a, Math.sin(a) * d.b, 0));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
      const tubeMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(d.color) }, uBase: { value: d.opacity }, uPhase: { value: d.phase } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uColor; uniform float uBase; uniform float uPhase;
          varying vec2 vUv;
          void main(){
            float t = fract(vUv.x - uTime * 0.055 + uPhase);
            float pulse = exp(-pow(min(t, 1.0 - t), 2.0) / 0.0014);
            float a = uBase * 0.42 + pulse * 0.85;
            vec3 c = mix(uColor, vec3(1.0), pulse * 0.8);
            gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
          }`
      });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 180, 0.012, 6, true), tubeMat);
      tube.renderOrder = 10; g.add(tube);
      const moving = d.pearls.map(p => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), new THREE.MeshBasicMaterial({ color: SC.orbitPulse, toneMapped: false }));
        g.add(dot);
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowWhite, color: d.color, transparent: true, opacity: 0.88, depthWrite: false, blending: THREE.AdditiveBlending }));
        glow.scale.set(0.24, 0.24, 1); g.add(glow);
        return { dot, glow, curve, speed: p.speed, phase: p.phase };
      });
      orbits.push({ g, moving, tubeMat, d });
    });

    /* 市场信号节点（大小 = 外部热度；高价值节点柔和金色） */
    nodeTopics = homeNodeTopics();
    nodesGroup = new THREE.Group(); root.add(nodesGroup);
    const glowNode = radialTexture([[0, 'rgba(255,255,255,1)'], [0.28, 'rgba(255,255,255,.70)'], [0.60, 'rgba(186,222,252,.30)'], [1, 'rgba(150,200,246,0)']]);
    nodeTopics.forEach((t, i) => {
      const slot = SLOTS[i % SLOTS.length];
      const pos = new THREE.Vector3(slot.r * Math.cos(slot.phi) * Math.cos(slot.theta), slot.r * Math.sin(slot.phi), slot.r * Math.cos(slot.phi) * Math.sin(slot.theta));
      const st = HOME_NODE_STATUS[t.status] || { hex: '#2A6C9F' };
      const gold = t.grade === '高潜';
      const col = new THREE.Color(gold ? '#D8AE68' : st.hex);
      const rad = 0.084 + Math.max(0, t.heat - 70) * 0.0028;
      const mat = new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.05, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 1.2, transparent: true, opacity: 0.94 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(rad, 20, 16), mat);
      mesh.position.copy(pos); mesh.userData.nodeIndex = i; nodesGroup.add(mesh);
      const rim = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.16, 20, 16), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.42, side: THREE.BackSide, depthWrite: false }));
      rim.position.copy(pos); nodesGroup.add(rim);
      const glowBase = rad * 3.9;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gold ? glowGold : glowNode, color: gold ? SC.gold : col, transparent: true, opacity: gold ? 0.52 : 0.38, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.position.copy(pos); glow.scale.set(glowBase, glowBase, 1); glow.renderOrder = 11; nodesGroup.add(glow);
      nodes.push({ mesh, rim, glow, glowBase, topicId: t.id, scale: 1, phase: i * 1.05 });
    });

    /* 节点 → 星核 / 节点间的微弱流动连线 */
    const addLink = (a, b, bend, color, opacity, flowSpeed) => {
      const mid = a.clone().add(b).multiplyScalar(0.5).multiplyScalar(bend);
      const curve = new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone());
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)), new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
      line.renderOrder = 9; nodesGroup.add(line);
      const flow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowWhite, color: color, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
      flow.scale.set(0.14, 0.14, 1); flow.renderOrder = 12; nodesGroup.add(flow);
      links.push({ curve, flow, speed: flowSpeed, phase: Math.random() });
    };
    nodes.forEach((n, i) => {
      const dir = n.mesh.position.clone().normalize();
      addLink(n.mesh.position, dir.multiplyScalar(ORB_R * 1.02), 1.03, i % 3 === 0 ? SC.gold : SC.orbit, 0.32, 0.22 + i * 0.025);
    });
    EDGES.forEach((e, k) => {
      if (e[0] >= nodes.length || e[1] >= nodes.length) return;
      addLink(nodes[e[0]].mesh.position, nodes[e[1]].mesh.position, 1.10, SC.orbit, 0.22, 0.14 + k * 0.02);
    });
  }

  function pickAt(px, py){
    if (!raycaster || !camera || !nodes.length) return null;
    const ndc = new THREE.Vector2((px / W) * 2 - 1, -(py / H) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const objs = nodes.map(n => n.mesh); if (corePick) objs.push(corePick);
    const hits = raycaster.intersectObjects(objs, false);
    if (!hits.length) return null;
    const o = hits[0].object;
    if (o === corePick) return { core: true };
    return o.userData.nodeIndex == null ? null : { idx: o.userData.nodeIndex };
  }

  /* ---------- labels follow 3D nodes ---------- */
  const tmpWp = new THREE.Vector3(), tmpP = new THREE.Vector3();
  function updateLabels(){
    if (!labels.length || !camera || !root) return;
    tmpP.set(root.position.x, root.position.y, 0).project(camera);
    const cx = (tmpP.x * 0.5 + 0.5) * W, cy = (-tmpP.y * 0.5 + 0.5) * H;
    nodes.forEach((n, i) => {
      const el = labels[i]; if (!el) return;
      n.mesh.getWorldPosition(tmpWp);
      const depth = Math.max(0, Math.min(1, (tmpWp.z + 2.4) / 4.8));
      tmpP.copy(tmpWp).project(camera);
      const sx = (tmpP.x * 0.5 + 0.5) * W, sy = (-tmpP.y * 0.5 + 0.5) * H;
      const dist = Math.sqrt((sx - cx) * (sx - cx) + (sy - cy) * (sy - cy));
      const behind = tmpWp.z < -0.20 && dist < orbPx;
      const vis = !behind;
      el.style.pointerEvents = vis ? 'auto' : 'none';
      el.style.opacity = vis ? (0.72 + 0.28 * depth).toFixed(2) : '0';
      el.style.left = Math.max(86, Math.min(W - 86, sx)).toFixed(1) + 'px';
      el.style.top = Math.max(28, Math.min(H - 48, sy)).toFixed(1) + 'px';
      el.style.transform = 'translate(-50%,-50%) scale(' + (0.90 + 0.10 * depth).toFixed(3) + ')';
      el.style.zIndex = String(6 + Math.round((tmpWp.z + 2.5) * 10));
      el.classList.toggle('on', i === hover);
    });
  }

  /* ---------- interaction ---------- */
  function bindSceneEvents(){
    host.addEventListener('pointerdown', e => {
      if (e.button != null && e.button !== 0) return;
      dragging = true; moved = false; downX = lastX = e.clientX; downY = lastY = e.clientY;
      try { host.setPointerCapture(e.pointerId); } catch (_){}
      clearHover();
      host.style.cursor = 'grabbing';
    }, { signal: ac.signal });
    host.addEventListener('pointermove', e => {
      const rect = host.getBoundingClientRect(); const px = e.clientX - rect.left, py = e.clientY - rect.top;
      pTargetX = (px / Math.max(1, W) - 0.5) * 2;
      pTargetY = (py / Math.max(1, H) - 0.5) * 2;
      if (dragging){
        if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 5) moved = true;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        tRotY += dx * 0.0055;
        tRotX = Math.max(-0.50, Math.min(0.50, tRotX + dy * 0.0032));
        return;
      }
      const hit = pickAt(px, py);
      if (hit && hit.idx != null) setNodeHover(hit.idx, px, py);
      else if (hit && hit.core) setCoreHover(px, py);
      else clearHover();
    }, { signal: ac.signal });
    const endDrag = e => {
      if (!dragging) return;
      dragging = false;
      try { host.releasePointerCapture(e.pointerId); } catch (_){}
      host.style.cursor = 'grab';
      if (!moved && e.type === 'pointerup'){
        const rect = host.getBoundingClientRect(); const px = e.clientX - rect.left, py = e.clientY - rect.top;
        const hit = pickAt(px, py);
        if (hit && hit.idx != null){ const t = nodeTopics[hit.idx]; if (t) { go('topic', t.id); return; } }
        else if (hit && hit.core){ go('topics'); return; }
      }
    };
    host.addEventListener('pointerup', endDrag, { signal: ac.signal });
    host.addEventListener('pointercancel', endDrag, { signal: ac.signal });
    host.addEventListener('pointerleave', () => { if (!dragging){ clearHover(); pTargetX = pTargetY = 0; } }, { signal: ac.signal });
    renderer.domElement.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      mode = 'fallback'; if (hero) hero.classList.add('no3d'); clearHover(); refreshStatus();
    }, { signal: ac.signal });
  }

  /* ---------- loop ---------- */
  function loop(){
    if (mode !== 'webgl') return;
    raf = requestAnimationFrame(loop);
    const now = performance.now();
    const dt = Math.min(Math.max(now - lastT, 0), 60) / 1000; lastT = now;
    if (document.hidden || !state || state.page !== 'home') return;
    if (!paused) clockT += dt;
    const spin = reduced ? 0 : 1;
    cRotY += (tRotY - cRotY) * 0.08; cRotX += (tRotX - cRotX) * 0.08;
    pX += (pTargetX - pX) * 0.055; pY += (pTargetY - pY) * 0.055;
    parallaxG.rotation.y = pX * 0.075; parallaxG.rotation.x = -pY * 0.055;
    camera.position.x = pX * 0.10; camera.position.y = 0.28 - pY * 0.07;
    camera.lookAt(0, 0, 0);

    nodesGroup.rotation.y = clockT * 0.048 * spin + cRotY;
    nodesGroup.rotation.x = cRotX;
    orb.rotation.y = clockT * 0.10 * spin + cRotY * 0.24;
    orb.rotation.x = cRotX * 0.28 + Math.sin(clockT * 0.22) * 0.028 * spin;
    coreMat.uniforms.uTime.value = clockT;
    orb.scale.setScalar(1 + Math.sin(clockT * 1.15) * 0.007 * spin);
    halo.material.opacity = 0.14 + Math.sin(clockT * 0.95) * 0.025 * spin;
    sparkles.rotation.y = clockT * 0.10 * spin; sparkles.rotation.x = clockT * 0.045 * spin;
    dust.rotation.y = -clockT * 0.025 * spin + pX * 0.03;
    logo.position.y = 0.03 + Math.sin(clockT * 0.75) * 0.016 * spin;
    logoGlow.position.y = logo.position.y;
    logoGlow.material.opacity = 0.12 + Math.sin(clockT * 1.25) * 0.02 * spin;
    plat.rotation.y = clockT * 0.03 * spin;
    orbits.forEach((o, k) => {
      o.g.rotation.y = o.d.rot[1] + clockT * 0.036 * (k % 2 ? -1 : 1) * spin + pX * 0.02;
      o.tubeMat.uniforms.uTime.value = clockT * spin;
      o.moving.forEach(m => {
        const t = ((clockT * m.speed * spin + m.phase) % 1 + 1) % 1;
        const pt = m.curve.getPoint(t);
        m.dot.position.copy(pt); m.glow.position.copy(pt);
      });
    });
    nodes.forEach((n, i) => {
      const breathe = 1 + Math.sin(clockT * 1.25 + n.phase) * 0.045 * spin;
      const target = (i === hover ? 1.42 : 1) * breathe;
      n.scale += (target - n.scale) * 0.16;
      n.mesh.scale.setScalar(n.scale); n.rim.scale.setScalar(n.scale); n.glow.scale.setScalar(n.glowBase * n.scale);
    });
    links.forEach(l => {
      const t = ((clockT * l.speed * spin + l.phase) % 1 + 1) % 1;
      l.flow.position.copy(l.curve.getPoint(t));
    });
    root.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    updateLabels();
    renderer.render(scene, camera);
  }

  function cleanupScene(){
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (ro) { try { ro.disconnect(); } catch (_){} ro = null; }
    if (scene){
      scene.traverse(o => {
        if (o.geometry){ try { o.geometry.dispose(); } catch (_){} }
        if (o.material){
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(m => { try { m.dispose(); } catch (_){} });
        }
      });
    }
    if (envRT){ try { envRT.dispose(); } catch (_){} envRT = null; }
    if (envTex){ try { envTex.dispose(); } catch (_){} envTex = null; }
    if (pmrem){ try { pmrem.dispose(); } catch (_){} pmrem = null; }
    if (renderer){
      try { const el = renderer.domElement; if (el && el.parentNode) el.parentNode.removeChild(el); renderer.dispose(); } catch (_){}
    }
    renderer = null; scene = null; camera = null; parallaxG = null; root = null; orb = null; nodesGroup = null;
    logo = null; logoGlow = null; halo = null; coreMat = null; glassMat = null; corePick = null; sparkles = null; dust = null; plat = null;
    raycaster = null; nodes = []; orbits = []; links = []; nodeTopics = [];
  }

  function dispose(){
    if (ac){ try { ac.abort(); } catch (_){} ac = null; }
    cleanupScene();
    hideTip();
    mode = null; hero = null; host = null; labels = []; hover = -1; coreHover = false;
    dragging = false; moved = false; tRotY = tRotX = cRotY = cRotX = 0; pTargetX = pTargetY = pX = pY = 0;
    clockT = 0; lastT = 0;
  }

  function mount(){
    dispose();
    hero = document.getElementById('homeHero');
    if (!hero) return;
    labels = Array.prototype.slice.call(hero.querySelectorAll('#heroLabels .hero-label'));
    nodeTopics = homeNodeTopics();
    paused = !!(state && state.aiPaused);
    reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    ac = new AbortController();
    bindLabels();
    mode = 'fallback'; hero.classList.add('no3d');
    if (hasWebGL()){
      try {
        buildScene();
        mode = 'webgl';
        hero.classList.remove('no3d');
        bindSceneEvents();
        ro = new ResizeObserver(() => { try { resize(); } catch (_){} });
        ro.observe(host);
        lastT = performance.now();
        loop();
      } catch (err){
        try { cleanupScene(); } catch (_){}
        mode = 'fallback'; hero.classList.add('no3d');
      }
    }
    refreshStatus();
  }

  function setPaused(v){
    paused = !!v;
    refreshStatus();
  }

  return { mount, dispose, setPaused, refreshStatus, get mode(){ return mode; } };
})();
