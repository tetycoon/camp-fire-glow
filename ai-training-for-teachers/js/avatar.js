/* =========================================================
   Teacher avatar beside the session "Reserve My Seat" button
   ---------------------------------------------------------
   Two ways to supply the avatar (set on #teacher-avatar in index.html):

   1. data-glb="assets/avatar/teacher.glb"
      A rigged 3D model with animation clips. Clip names are matched loosely:
        idle     (loops; breathing, small weight shifts)                  required
        tap      (gently taps the top of the button with the stick)        optional
        point    (moves the stick towards the button, points)             optional
        welcome  (open-hand welcoming gesture)                            optional
      data-tap-times="0.62,1.18" lists the moments (seconds into the tap clip)
      when the stick touches the button; the button gives a tiny "knock" then.
      If the model has ARKit-style blink morph targets (eyeBlinkLeft/Right or
      any target with "blink" in its name) the avatar blinks naturally, and its
      head turns towards the button now and then.

   2. data-webm / data-mov: a transparent video that already contains the whole
      loop (stand, tap the button, welcome, return). data-webm-hover / data-mov-hover
      is an optional short "tap + welcome" clip played on hover / tap / click.
      data-tap-times (seconds into the loop) and data-tap-times-hover (seconds
      into the hover clip) mark the stick contacts for the button's "knock".
      WebM (VP9 alpha) plays in Chrome, Edge and Firefox; Safari needs the
      HEVC-with-alpha .mov.

   The avatar is decorative: aria-hidden, pointer-events: none, never covers the
   button, and does not touch the registration flow. It loads only when the
   section comes near the screen, pauses off-screen and in background tabs,
   and stays still for visitors who prefer reduced motion.
   ========================================================= */
(function () {
  'use strict';

  var host = document.getElementById('teacher-avatar');
  if (!host) return;

  // Not shown on a local preview (localhost, 127.0.0.1, ::1 or a file opened from disk) unless the
  // address ends in ?avatar, so it can still be checked before going live.
  var h = location.hostname;
  var isLocal = location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || /\.localhost$/.test(h);
  if (isLocal && !/[?&]avatar\b/.test(location.search)) {
    host.remove();
    return;
  }

  var d = host.dataset;
  var glb = (d.glb || '').trim();
  var webm = (d.webm || '').trim();
  var mov = (d.mov || '').trim();
  if (!glb && !webm && !mov) return; // nothing configured: stay hidden, load nothing

  var wrap = host.parentElement;               // .session-cta
  var button = wrap.querySelector('.btn');     // the existing Reserve My Seat button
  var mirrored = d.mirror === 'true';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = window.matchMedia('(max-width: 767px)').matches;

  // Visibility gate shared by both players: run only when on screen and tab visible.
  var onScreen = false;
  var listeners = [];
  function active() { return onScreen && !document.hidden; }
  function notify() { listeners.forEach(function (fn) { fn(active()); }); }
  document.addEventListener('visibilitychange', notify);

  function ready() {
    host.classList.add('is-ready');
    wrap.classList.add('has-avatar');
  }
  function fail(err) {
    if (window.console) console.warn('[avatar] not shown:', err);
    host.remove();
    wrap.classList.remove('has-avatar');
  }

  // Stick contact: the button dips 1px and glows for a moment (no change to its size, colour or place).
  function times(s) { return (s || '').split(',').map(parseFloat).filter(function (n) { return n >= 0; }); }
  var tapTimes = times(d.tapTimes), tapTimesHover = times(d.tapTimesHover);
  var knockT;
  function knock() {
    if (!button || reduceMotion) return;
    button.classList.remove('is-knocked'); void button.offsetWidth;
    button.classList.add('is-knocked');
    clearTimeout(knockT); knockT = setTimeout(function () { button.classList.remove('is-knocked'); }, 180);
  }
  // Fires knock() when playback time crosses a contact moment (handles looping back to 0).
  function contactWatcher(list) {
    var last = -1;
    return function (t) {
      if (!list.length) return;
      if (last >= 0 && t >= last) { for (var i = 0; i < list.length; i++) if (list[i] > last && list[i] <= t) knock(); }
      else if (last >= 0 && t < last) { for (var k = 0; k < list.length; k++) if (list[k] <= t) knock(); }
      last = t;
    };
  }

  // Hover / keyboard focus / tap / click on the button → "attend" (tap + welcome).
  function onAttend(fn) {
    if (!button) return;
    var t;
    function go() { clearTimeout(t); t = setTimeout(fn, 60); }
    button.addEventListener('mouseenter', go);
    button.addEventListener('focus', go);
    button.addEventListener('touchstart', go, { passive: true });
    button.addEventListener('click', go); // only listens; the registration popup opens exactly as before
  }

  // Lazy start: load when the section is ~400px from the viewport.
  var started = false;
  var io = new IntersectionObserver(function (entries) {
    onScreen = entries[0].isIntersecting;
    if (onScreen && !started) {
      started = true;
      try { (glb ? startGlb : startVideo)(); } catch (e) { fail(e); }
    }
    notify();
  }, { rootMargin: '400px 0px' });
  io.observe(host);

  /* ---------------------------------------------------------
     Video player (transparent WebM / HEVC .mov)
     --------------------------------------------------------- */
  function makeVideo(webmSrc, movSrc, loop) {
    var v = document.createElement('video');
    v.className = 'teacher-avatar-media';
    v.muted = true; v.defaultMuted = true; v.loop = loop;
    v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.disablePictureInPicture = true;
    if (d.poster) v.poster = d.poster;
    // Safari first: Chrome reports it cannot play hvc1, so it falls through to WebM.
    if (movSrc) { var s1 = document.createElement('source'); s1.src = movSrc; s1.type = 'video/quicktime; codecs="hvc1"'; v.appendChild(s1); }
    if (webmSrc) { var s2 = document.createElement('source'); s2.src = webmSrc; s2.type = 'video/webm; codecs="vp9"'; v.appendChild(s2); }
    return v;
  }

  function startVideo() {
    var main = makeVideo(webm, mov, true);
    var hoverWebm = (d.webmHover || '').trim(), hoverMov = (d.movHover || '').trim();
    var hover = (hoverWebm || hoverMov) ? makeVideo(hoverWebm, hoverMov, false) : null;
    var current = main;
    if (hover) hover.style.display = 'none';

    main.addEventListener('loadeddata', function () { ready(); sync(active()); }, { once: true });
    main.addEventListener('error', function () { fail('video failed to load'); }, { once: true });
    var lastSource = main.querySelector('source:last-child');
    if (lastSource) lastSource.addEventListener('error', function () { if (!main.currentSrc) fail('no playable video source'); });

    host.appendChild(main);
    if (hover) host.appendChild(hover);

    // Contact timing: check the playing video's time every frame, only while it plays.
    var watchMain = contactWatcher(tapTimes), watchHover = contactWatcher(tapTimesHover), watchRaf = 0;
    function watch() {
      watchRaf = 0;
      if (current.paused) return;
      (current === main ? watchMain : watchHover)(current.currentTime);
      watchRaf = requestAnimationFrame(watch);
    }
    [main, hover].forEach(function (v) { if (v) v.addEventListener('playing', function () { if (!watchRaf) watch(); }); });

    function sync(on) {
      if (reduceMotion) { current.pause(); return; }
      if (on) { var p = current.play(); if (p && p.catch) p.catch(function () {}); }
      else current.pause();
    }
    listeners.push(sync);

    if (hover && !reduceMotion) {
      onAttend(function () {
        if (current === hover) return;
        main.pause(); main.style.display = 'none';
        hover.style.display = ''; hover.currentTime = 0;
        current = hover; sync(active());
      });
      hover.addEventListener('ended', function () {
        hover.style.display = 'none'; main.style.display = '';
        current = main; sync(active());
      });
    }
  }

  /* ---------------------------------------------------------
     3D player (Three.js, loaded from a CDN only when needed)
     --------------------------------------------------------- */
  function startGlb() {
    // "three" and "three/addons/" are mapped to the CDN by the import map in index.html.
    Promise.all([
      import('three'),
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/environments/RoomEnvironment.js')
    ]).then(function (m) {
      run(m[0], m[1].GLTFLoader, m[2].RoomEnvironment);
    }).catch(fail);
  }

  function run(THREE, GLTFLoader, RoomEnvironment) {
    var canvas = document.createElement('canvas');
    canvas.className = 'teacher-avatar-media';
    host.appendChild(canvas);

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isSmall, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    var scene = new THREE.Scene();
    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Soft studio lighting: warm key from the front-left (the button side), cool brand-blue rim.
    var key = new THREE.DirectionalLight(0xfff4e8, 1.6); key.position.set(mirrored ? 2 : -2, 3, 3); scene.add(key);
    var rim = new THREE.DirectionalLight(0x8fd8ff, 1.1); rim.position.set(mirrored ? -2.5 : 2.5, 2.5, -2); scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 0.5));

    var camera = new THREE.PerspectiveCamera(24, 2 / 3, 0.05, 50);

    var frameInfo = null; // set once the model is loaded
    function size() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (!frameInfo) return;
      // Keep the figure on the button side of its box (left, or right when mirrored).
      var halfW = frameInfo.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      var shift = Math.max(0, halfW - frameInfo.halfModelW * 1.08) * (mirrored ? -1 : 1);
      camera.position.x = shift;
      camera.lookAt(shift, frameInfo.lookY, 0);
    }

    new GLTFLoader().load(glb, function (gltf) {
      var model = gltf.scene;
      scene.add(model);

      // Bones and blink targets.
      var head = null, blinkMeshes = [];
      model.traverse(function (o) {
        if (o.isBone) {
          if (!head && /head/i.test(o.name) && !/top|end/i.test(o.name)) head = o;
        }
        if (o.isMesh) {
          o.frustumCulled = false;
          if (o.morphTargetDictionary) {
            var idx = Object.keys(o.morphTargetDictionary).filter(function (k) { return /blink/i.test(k); })
              .map(function (k) { return o.morphTargetDictionary[k]; });
            if (idx.length) blinkMeshes.push({ mesh: o, idx: idx });
          }
        }
      });
      var headRest = head ? head.quaternion.clone() : null;

      // Animation clips.
      var mixer = new THREE.AnimationMixer(model);
      function clip(re) { return gltf.animations.filter(function (a) { return re.test(a.name); })[0]; }
      var clips = {
        idle: clip(/idle|stand|breath/i) || gltf.animations[0],
        tap: clip(/tap|knock/i),
        point: clip(/point|present|stick/i),
        welcome: clip(/welcome|greet|open|wave/i)
      };
      if (!clips.idle) { fail('the model has no animation clips'); return; }
      var actions = {};
      Object.keys(clips).forEach(function (k) {
        if (!clips[k]) return;
        var a = mixer.clipAction(clips[k]);
        if (k !== 'idle') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
        actions[k] = a;
      });
      var current = actions.idle; current.play();

      // Frame the figure in its idle pose (not the rig's T-pose): feet at the bottom, a little headroom.
      mixer.update(0); model.updateMatrixWorld(true);
      var box = new THREE.Box3().setFromObject(model, true);
      var sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      model.position.sub(new THREE.Vector3(c.x, box.min.y, c.z));
      var fit = (sz.y * 1.06) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      camera.position.set(0, sz.y * 0.53, fit + sz.z);
      camera.lookAt(0, sz.y * 0.5, 0);
      frameInfo = { dist: fit + sz.z, halfModelW: sz.x / 2, lookY: sz.y * 0.5 };
      var lookWeight = 0, lookTarget = 0;

      function fadeTo(name) {
        var next = actions[name]; if (!next || next === current) return;
        next.reset().setEffectiveWeight(1).play();
        current.crossFadeTo(next, 0.45, false);
        current = next;
      }
      // The teaching loop: idle → tap the button with the stick (or point) → welcome → idle, every ~7 s.
      var queue = [], idleFor = 0, nextCycle = 4 + Math.random() * 2;
      var gesture = actions.tap ? 'tap' : 'point';
      function cycle() { queue = [gesture, 'welcome'].filter(function (n) { return actions[n]; }); advance(); }
      var watchTap = contactWatcher(tapTimes);
      function advance() {
        var n = queue.shift();
        if (n) { fadeTo(n); lookTarget = 1; }
        else { fadeTo('idle'); lookTarget = 0; idleFor = 0; nextCycle = 5 + Math.random() * 3; }
      }
      mixer.addEventListener('finished', function (e) { if (e.action === current) advance(); });
      onAttend(function () { if (current === actions.idle || !queue.length) cycle(); });

      // Blinking.
      var blinkT = 0, nextBlink = 1.5 + Math.random() * 3, blinkDur = 0.16;
      // Occasional glance at the button while idle.
      var glanceT = 0, nextGlance = 3 + Math.random() * 3, glancing = 0;

      var yawSign = mirrored ? 1 : -1; // button is to the avatar's screen-left
      var tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
      var clock = new THREE.Clock(), raf = 0;

      function frame() {
        raf = requestAnimationFrame(frame);
        var dt = Math.min(clock.getDelta(), 0.05);

        if (current === actions.idle && Object.keys(actions).length > 1) {
          idleFor += dt; if (idleFor > nextCycle) cycle();
        }

        if (head && headRest) head.quaternion.copy(headRest); // reset before the mixer writes
        mixer.update(dt);
        if (actions.tap && current === actions.tap) watchTap(actions.tap.time);

        // Head look: towards the button while pointing, plus brief idle glances.
        glanceT += dt;
        if (glanceT > nextGlance) { glancing = glancing ? 0 : 1; glanceT = 0; nextGlance = glancing ? 1.4 : 4 + Math.random() * 4; }
        var want = Math.max(lookTarget, current === actions.idle ? glancing * 0.6 : 0);
        lookWeight += (want - lookWeight) * Math.min(1, dt * 3);
        if (head && lookWeight > 0.001) {
          var down = current === actions.tap ? 0.22 : 0.06; // looks down at the button while tapping
          tmpE.set(down * lookWeight, yawSign * 0.38 * lookWeight, 0);
          head.quaternion.multiply(tmpQ.setFromEuler(tmpE));
        }

        // Blink (eyelids close and open quickly; overrides the clip only while blinking).
        if (blinkMeshes.length) {
          blinkT += dt;
          var b = 0;
          if (blinkT > nextBlink) {
            var p = (blinkT - nextBlink) / blinkDur;
            b = p < 1 ? Math.sin(p * Math.PI) : 0;
            if (p >= 1) { blinkT = 0; nextBlink = 2 + Math.random() * 4; if (Math.random() < 0.15) nextBlink = 0.25; }
          }
          blinkMeshes.forEach(function (m) {
            m.idx.forEach(function (i) { m.mesh.morphTargetInfluences[i] = Math.max(m.mesh.morphTargetInfluences[i] || 0, b); });
          });
        }

        renderer.render(scene, camera);
      }

      function sync(on) {
        if (reduceMotion) { cancelAnimationFrame(raf); raf = 0; mixer.update(0); renderer.render(scene, camera); return; }
        if (on && !raf) { clock.getDelta(); frame(); }
        else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
      }
      listeners.push(sync);

      size();
      new ResizeObserver(function () { size(); if (!raf) renderer.render(scene, camera); }).observe(host);
      renderer.render(scene, camera);
      ready();
      sync(active());
    }, undefined, fail);
  }
})();
