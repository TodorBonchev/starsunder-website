// Real match footage: lazy loading, keyboard tabs, reduced motion, and offscreen pause.
function initGameplayReel() {
    const section = document.querySelector('.reel');
    if (!section) return;
    const stage = section.querySelector('.reel-stage');
    const videos = Array.prototype.slice.call(section.querySelectorAll('.reel-video'));
    const poster = section.querySelector('.reel-poster');
    const toggle = section.querySelector('.reel-toggle');
    const sizeLabel = section.querySelector('.reel-toggle-size');
    const expand = section.querySelector('.reel-expand');
    const status = section.querySelector('.reel-status');
    const rail = section.querySelector('.reel-rail');
    const tabs = Array.prototype.slice.call(section.querySelectorAll('.reel-tab'));
    if (!stage || videos.length !== 2 || !poster || !toggle || !sizeLabel || !expand || !status || !rail || !tabs.length) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const film = document.getElementById('film-player');
    const conn = navigator.connection || {};
    const frugal = conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType || '');
    const narrow = window.matchMedia('(max-width: 768px)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const canPlay = !!(videos[0].canPlayType && videos[0].canPlayType('video/mp4; codecs="avc1.640028"'));
    // Data Saver gets the small cut on any viewport; only desktop broadband buffers ahead.
    const useMobileCut = narrow || frugal;
    const prefetchAhead = fine && !narrow && !frugal;
    // A browser refusal stays manual even if the viewer later changes motion preferences.
    let autoplayAllowed = !frugal && canPlay;
    const auto = () => autoplayAllowed && !motion.matches;
    if (!canPlay) stage.classList.add('no-video');
    if (frugal) stage.classList.add('is-frugal');

    let current = 0, front = 0, armed = false, visibleFraction = 0, userPaused = false;
    let cutToken = 0, armTimer = 0, nativeFs = false;
    const warmed = {};
    const noop = () => {};

    const srcFor = (tab) => (useMobileCut && tab.dataset.srcMobile) || tab.dataset.src;
    const mbFor = (tab) => useMobileCut ? tab.dataset.mbMobile : tab.dataset.mb;
    const frontVideo = () => videos[front];
    const attached = (v) => !!v.getAttribute('src');
    const has = (cls) => stage.classList.contains(cls);
    // A modal obscures the stage without changing its intersection with the viewport.
    const onScreen = () => !document.hidden && !(film && film.open)
        && (visibleFraction >= 0.15 || nativeFs || has('is-fullscreen'));

    function setLabel() {
        const tab = tabs[current];
        const playing = has('is-playing') && !has('is-paused') && attached(frontVideo());
        const mb = mbFor(tab);
        toggle.setAttribute('aria-label', playing ? 'Pause gameplay reel'
            : 'Play clip: ' + tab.dataset.title + (frugal && mb ? ' (' + mb + ' MB)' : ''));
        sizeLabel.textContent = (frugal && mb) ? '\u2248 ' + mb + ' MB' : '';
    }
    function progress(tab, frac) {
        tab.querySelector('.reel-tab-progress').style.transform = 'scaleX(' + frac + ')';
    }

    // Resolves once the poster has decoded, or after 400ms: a slow poster never holds a cut.
    function showPoster(tab) {
        return new Promise((resolve) => {
            let done = false;
            const finish = () => { if (done) return; done = true; stage.classList.add('has-poster'); resolve(); };
            if (poster.getAttribute('src') !== tab.dataset.poster) poster.src = tab.dataset.poster;
            poster.alt = 'Starsunder gameplay in ' + tab.dataset.title;
            if (poster.decode) {
                poster.decode().then(finish, finish);
            } else {
                poster.onload = finish;
                poster.onerror = finish;
                if (poster.complete) finish();
            }
            setTimeout(finish, 400);
        });
    }
    function attach(v, i, preload) {
        v.preload = preload || 'auto';
        v.dataset.clip = String(i);
        v.src = srcFor(tabs[i]);
        v.load();
    }
    // Frees the decoder and its buffer; the HTTP cache keeps the bytes for the next lap.
    function release(v) {
        v.pause();
        if (attached(v)) { v.removeAttribute('src'); v.load(); }
        delete v.dataset.clip;
    }
    function toIdle(failed) {
        release(frontVideo());
        stage.classList.remove('is-loading', 'is-playing', 'is-paused', 'is-cutting', 'is-cutting-user');
        stage.classList.add('is-idle');
        if (failed) {
            stage.classList.add('is-error');
            status.textContent = "Couldn't load that clip. Press play to try again.";
        }
        setLabel();
    }
    function tryPlay(v) {
        const token = cutToken;
        stage.classList.add('is-loading');
        stage.classList.remove('is-idle', 'is-error');
        status.textContent = '';
        const attempt = v.play();
        if (attempt && typeof attempt.catch === 'function') {
            attempt.catch((err) => {
                if (token !== cutToken || v !== frontVideo() || !attached(v)) return;
                const name = (err && err.name) || '';
                if (name === 'AbortError') return;                       // a newer cut or a pause interrupted it: expected
                if (name === 'NotSupportedError') { toIdle(true); return; } // the file itself failed to load
                autoplayAllowed = false;                                 // autoplay refused: keep the poster, free the bytes
                toIdle(false);
            });
        }
    }
    function select(i) {
        current = i;
        tabs.forEach((t, k) => {
            const on = k === i;
            t.setAttribute('aria-selected', on ? 'true' : 'false');
            t.tabIndex = on ? 0 : -1;
            progress(t, 0);
        });
        stage.setAttribute('aria-labelledby', tabs[i].id);
        // Keep the active tab in view on the phone rail. Only the rail scrolls, never the page.
        if (rail.scrollWidth > rail.clientWidth) {
            const left = tabs[i].offsetLeft - (rail.clientWidth - tabs[i].offsetWidth) / 2;
            if (!motion.matches && 'scrollBehavior' in document.documentElement.style) {
                rail.scrollTo({ left: left, behavior: 'smooth' });
            } else {
                rail.scrollLeft = left;
            }
        }
    }

    // Everything happens under the closed shutter: the old clip is released, the two
    // elements swap roles, the poster and clip are swapped, and the shutter opens on
    // the target's first frame. Only the latest cut is allowed to reopen it.
    function swapNow(i, token) {
        const old = videos[front];
        const next = videos[1 - front];
        release(old);
        front = 1 - front;
        old.classList.remove('is-front');
        next.classList.add('is-front');
        stage.classList.remove('is-playing', 'is-paused', 'is-error', 'is-loading');
        status.textContent = '';
        const ready = showPoster(tabs[i]);
        if (auto() && onScreen()) {
            userPaused = false;
            if (next.dataset.clip !== String(i)) attach(next, i);
            tryPlay(next);
        } else {
            // A film or a tab switch can interrupt the 130ms cut. Keep the new
            // poster, then re-arm on return instead of playing behind the film.
            release(next);
            armed = !auto();
            stage.classList.add('is-idle');
        }
        setLabel();
        ready.then(() => { if (token === cutToken) stage.classList.remove('is-cutting', 'is-cutting-user'); });
    }
    function cutTo(i, byUser) {
        const token = ++cutToken;
        select(i);
        armed = true;
        if (motion.matches) { swapNow(i, token); return; }
        stage.classList.add('is-cutting');
        if (byUser) stage.classList.add('is-cutting-user');
        setTimeout(() => { if (token === cutToken) swapNow(i, token); }, 130);
    }
    // First show: no shutter, the poster is already up and the clip fades in over it.
    function arm() {
        if (armed || !onScreen() || !auto()) return;
        armed = true;
        userPaused = false;
        attach(frontVideo(), current);
        tryPlay(frontVideo());
        setLabel();
    }
    function sync() {
        const visible = onScreen();
        if (!armed && visible && visibleFraction >= 0.5 && auto()) {
            if (!armTimer) armTimer = setTimeout(() => { armTimer = 0; arm(); }, 350);
        } else if (armTimer) {
            clearTimeout(armTimer);
            armTimer = 0;
        }
        const v = frontVideo();
        if (!visible) {
            v.pause();
            if (attached(videos[1 - front])) release(videos[1 - front]);
        } else if (attached(v) && !has('is-idle') && !userPaused && !v.ended && v.paused) {
            tryPlay(v);
        }
    }

    videos.forEach((v) => {
        v.addEventListener('playing', () => {
            if (v !== frontVideo() || v.paused) return;
            stage.classList.add('is-playing');
            stage.classList.remove('is-loading', 'is-paused', 'is-error');
            status.textContent = '';
            setLabel();
            // Warm only the NEXT poster (~60KB) so the coming cut opens on a frame, not on black.
            const n = (current + 1) % tabs.length;
            if (auto() && onScreen() && !warmed[n]) { warmed[n] = true; (new Image()).src = tabs[n].dataset.poster; }
        });
        v.addEventListener('timeupdate', () => {
            if (v !== frontVideo() || !v.duration) return;
            progress(tabs[current], v.currentTime / v.duration);
            // Desktop only: buffer the next clip in the standby element. It never plays until it is front.
            const n = (current + 1) % tabs.length;
            const standby = videos[1 - front];
            if (prefetchAhead && auto() && onScreen() && !v.paused && !nativeFs && standby.dataset.clip !== String(n)
                && v.currentTime / v.duration > 0.6) {
                attach(standby, n, 'auto');
            }
        });
        v.addEventListener('ended', () => {
            if (v !== frontVideo()) return;
            // Inside the iPhone's native player a cut would dump the viewer back inline; loop in place instead.
            if (nativeFs && auto() && onScreen()) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(noop); return; }
            if (auto()) cutTo((current + 1) % tabs.length, false);
            else toIdle(false);
        });
        v.addEventListener('error', () => {
            if (v !== frontVideo() || !attached(v)) return;
            toIdle(true);
        });
        v.addEventListener('webkitbeginfullscreen', () => { nativeFs = true; });
        v.addEventListener('webkitendfullscreen', () => { nativeFs = false; sync(); });
    });

    toggle.addEventListener('click', () => {
        const v = frontVideo();
        // Manual mode, a refusal or an error: this tap is the consent.
        if (has('is-idle') || !attached(v)) {
            armed = true;
            userPaused = false;
            if (v.dataset.clip !== String(current)) attach(v, current);
            tryPlay(v);
            setLabel();
            return;
        }
        if (v.paused) {
            userPaused = false;
            stage.classList.remove('is-paused');
            tryPlay(v);
        } else {
            userPaused = true;
            v.pause();
            stage.classList.add('is-paused');
            stage.classList.remove('is-loading');
        }
        setLabel();
    });

    tabs.forEach((t, i) => {
        t.addEventListener('click', () => {
            const v = frontVideo();
            if (i === current && attached(v) && !v.paused && !has('is-idle')) return;
            cutTo(i, true);
        });
        // Manual activation: arrows and Home/End move focus only, Enter/Space cut via the native click.
        t.addEventListener('keydown', (e) => {
            const target = e.key === 'ArrowRight' ? (i + 1) % tabs.length
                : e.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length
                : e.key === 'Home' ? 0
                : e.key === 'End' ? tabs.length - 1
                : -1;
            if (target < 0) return;
            e.preventDefault();
            tabs.forEach((x, k) => { x.tabIndex = k === target ? 0 : -1; });
            tabs[target].focus();
        });
    });

    // Fullscreen goes on the stage so the toggle and the cuts keep working; iPhone can only fullscreen the <video>.
    const fsReq = stage.requestFullscreen || stage.webkitRequestFullscreen;
    const iosFs = !fsReq && !!videos[0].webkitEnterFullscreen;
    if (iosFs) stage.classList.add('ios-fs');
    if (!fsReq && !iosFs) stage.classList.add('no-fullscreen');
    expand.addEventListener('click', () => {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
            (document.exitFullscreen || document.webkitExitFullscreen).call(document);
            return;
        }
        if (fsReq) { const p = fsReq.call(stage); if (p && p.catch) p.catch(noop); return; }
        const v = frontVideo();
        if (!attached(v)) return;
        const go = () => { try { v.webkitEnterFullscreen(); } catch (e) {} };
        if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
    });
    function onFs() {
        const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
        stage.classList.toggle('is-fullscreen', on);
        expand.setAttribute('aria-label', on ? 'Exit fullscreen' : 'View fullscreen');
    }
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);

    // Boot: tab 1 selected, the idle glyph only in manual mode, nothing fetched yet.
    select(0);
    if (!auto()) stage.classList.add('is-idle');
    setLabel();

    if ('IntersectionObserver' in window) {
        // Warm the selected poster a screen early so the stage is never empty when it arrives.
        const warm = new IntersectionObserver((entries) => {
            entries.forEach((entry) => { if (entry.isIntersecting) { showPoster(tabs[current]); warm.disconnect(); } });
        }, { rootMargin: '300px 0px' });
        warm.observe(stage);
        // Arrival gate: at least half visible for 350ms attaches clip 1, so a smooth-scroll
        // fly-by past the stage costs nothing. Under 15% pauses; back above resumes.
        new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                visibleFraction = entry.isIntersecting ? entry.intersectionRatio : 0;
                sync();
            });
        }, { threshold: [0, 0.15, 0.5] }).observe(stage);
    } else {
        showPoster(tabs[0]);
        visibleFraction = 1;
        arm();
    }
    if (film && 'MutationObserver' in window) {
        new MutationObserver(sync).observe(film, { attributes: true, attributeFilter: ['open'] });
    }
    function onMotionChange() {
        if (motion.matches) {
            // Keep the frame and the Play control. Nothing resumes without a tap.
            userPaused = true;
            frontVideo().pause();
            release(videos[1 - front]);
            stage.classList.remove('is-loading');
            stage.classList.add(attached(frontVideo()) ? 'is-paused' : 'is-idle');
            setLabel();
        }
        sync();
    }
    if (motion.addEventListener) motion.addEventListener('change', onMotionChange);
    else if (motion.addListener) motion.addListener(onMotionChange);
    document.addEventListener('visibilitychange', sync);
}

initGameplayReel();
