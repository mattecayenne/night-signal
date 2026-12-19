(() => {
  /** @type {HTMLAudioElement | undefined} */
  let activeAudio;

  /** @param {number} seconds */
  function timestamp(seconds) {
    const total = Math.floor(Math.max(0, seconds));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  for (const player of document.querySelectorAll('[data-player]')) {
    if (!(player instanceof HTMLElement)) continue;

    const nodes = {
      audio: player.querySelector('audio'),
      play: player.querySelector('[data-play]'),
      seek: player.querySelector('input[type=range]'),
      timer: player.querySelector('[data-time]'),
      total: player.querySelector('[data-total]'),
      error: player.querySelector('[data-player-error]'),
    };
    if (!(nodes.audio instanceof HTMLAudioElement) || !(nodes.play instanceof HTMLButtonElement) ||
        !(nodes.seek instanceof HTMLInputElement) || !(nodes.timer instanceof HTMLElement) ||
        !(nodes.total instanceof HTMLElement) || !(nodes.error instanceof HTMLElement)) continue;

    const { audio, play, seek, timer, total, error } = nodes;
    const versions = player.querySelectorAll('button[data-version]');
    const title = player.querySelector('h3')?.textContent;
    const sources = { before: player.dataset.before, after: player.dataset.after };
    if (!sources.before || !sources.after) continue;

    /** @type {'before' | 'after'} */
    let version = 'before';
    let duration = Number(player.dataset.duration);
    let position = 0;
    let pendingSeek = false;
    let request = 0;
    let wantsPlayback = false;

    function renderTime() {
      seek.value = String(position);
      timer.textContent = timestamp(position);
      total.textContent = timestamp(duration);
      seek.setAttribute('aria-valuetext', `${timestamp(position)} of ${timestamp(duration)}`);
    }

    function renderPlayback() {
      play.classList.toggle('is-playing', wantsPlayback);
      play.setAttribute('aria-label', `${wantsPlayback ? 'Pause' : 'Play'} ${title ?? 'comparison'}`);
    }

    function failure() {
      wantsPlayback = false;
      renderPlayback();
      error.textContent = 'Audio couldn’t play. Try again or switch versions.';
      error.hidden = false;
    }

    /** @param {number} nextPosition */
    function setPosition(nextPosition) {
      position = Math.max(0, Math.min(duration, nextPosition));
      if (audio.readyState >= HTMLMediaElement.HAVE_METADATA && !audio.error) {
        audio.currentTime = position;
      } else {
        pendingSeek = true;
      }
      renderTime();
    }

    function loadVersion() {
      const source = sources[version];
      if (!source) return;
      request++;
      pendingSeek = true;
      audio.src = source;
      audio.load();
    }

    function startPlayback() {
      if (activeAudio && activeAudio !== audio) {
        activeAudio.pause();
        activeAudio.dispatchEvent(new Event('comparison-stop'));
      }
      activeAudio = audio;
      error.hidden = true;
      wantsPlayback = true;
      renderPlayback();
      const currentRequest = ++request;
      audio.play().catch(() => {
        if (currentRequest === request && wantsPlayback) failure();
      });
    }

    function stopPlayback() {
      request++;
      wantsPlayback = false;
      audio.pause();
      renderPlayback();
    }

    play.addEventListener('click', () => {
      if (wantsPlayback) {
        stopPlayback();
        return;
      }
      if (position >= duration) setPosition(0);
      if (!audio.hasAttribute('src') || audio.error) loadVersion();
      startPlayback();
    });

    for (const choice of versions) {
      if (!(choice instanceof HTMLButtonElement)) continue;
      choice.addEventListener('click', () => {
        const next = choice.dataset.version;
        if ((next !== 'before' && next !== 'after') || version === next) return;

        const resume = wantsPlayback;
        const loaded = audio.hasAttribute('src');
        stopPlayback();
        version = next;
        for (const option of versions) option.setAttribute('aria-pressed', String(option === choice));
        error.hidden = true;
        if (loaded) loadVersion();
        if (resume) startPlayback();
      });
    }

    seek.addEventListener('input', () => {
      setPosition(seek.valueAsNumber);
      if (!audio.hasAttribute('src') || audio.error) {
        error.hidden = true;
        loadVersion();
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
      seek.max = String(duration);
      if (pendingSeek) {
        pendingSeek = false;
        setPosition(position);
      }
    });
    audio.addEventListener('timeupdate', () => {
      if (!pendingSeek && !audio.seeking) {
        position = audio.currentTime;
        renderTime();
      }
    });
    audio.addEventListener('ended', stopPlayback);
    audio.addEventListener('comparison-stop', stopPlayback);
    audio.addEventListener('error', failure);
    for (const control of player.querySelectorAll('[data-player-control]')) {
      if (control instanceof HTMLElement) control.hidden = false;
    }
  }
})();
