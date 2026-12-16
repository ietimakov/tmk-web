/* A short flight between the fixed Earth and Moon decorations. */
document.addEventListener('DOMContentLoaded', () => {
    const rocket = document.getElementById('spaceRocket');
    const earth = document.querySelector('.space-planet--earth');
    const moon = document.querySelector('.space-planet--moon');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!rocket || !earth || !moon || !rocket.animate) return;

    const DURATION = 6800;
    let flight = null;
    let nextFlight = null;
    let resizeTimer = null;
    let rocketEnabled = false;
    let flightStarted = false;

    const isMobile = () => window.matchMedia('(max-width: 600px)').matches;


    function clearFlight() {
        window.clearTimeout(nextFlight);
        window.clearTimeout(resizeTimer);
        if (flight) flight.cancel();
        flight = null;
        rocket.classList.remove('is-flying');
        rocket.style.visibility = 'hidden';
    }

    function scheduleFlight(delay) {
        window.clearTimeout(nextFlight);
        if (!document.hidden && !reducedMotion.matches && !isMobile() && rocketEnabled && !flightStarted) {
            nextFlight = window.setTimeout(runFlight, delay);
        }
    }

    function runFlight() {
        if (document.hidden || reducedMotion.matches || isMobile() || !rocketEnabled || flightStarted) return;

        flightStarted = true;

        const earthRect = earth.getBoundingClientRect();
        const moonRect = moon.getBoundingClientRect();
        const from = {
            x: Math.min(window.innerWidth - 22, earthRect.left + earthRect.width * 0.25),
            y: earthRect.top + earthRect.height * 0.7
        };
        const to = {
            x: Math.max(18, moonRect.left + moonRect.width * 0.78),
            y: moonRect.top + moonRect.height * 0.36
        };
        const halfWidth = rocket.offsetWidth / 2;
        const halfHeight = rocket.offsetHeight / 2;
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const departure = Math.atan2(cy - to.y, cx - to.x) * 180 / Math.PI;
        function frame(offset, x, y, angle, bank, scale, opacity = 1, easing = 'linear') {
            return {
                offset, opacity, easing,
                transform: `translate3d(${x - halfWidth}px, ${y - halfHeight}px, 0) rotate(${angle}deg) perspective(760px) rotateX(${bank}deg) scale(${scale})`
            };
        }

        // Approach, hold the logo in view for two seconds, then ignite.
        const frames = [
            frame(0, from.x, from.y, -15, 43, .04, 0),
            frame(.08, from.x + (cx - from.x) * .1, from.y + (cy - from.y) * .07, -17, 34, .18, 1, 'cubic-bezier(.33,.12,.32,1)'),
            frame(.52, cx, cy, -5, 0, 1.26, 1, 'ease-in-out'),
            frame(.68, cx - 3, cy - 5, -4, 3, 1.29, 1, 'ease-in-out'),
            frame(.82, cx - 5, cy, -5, 0, 1.26, 1, 'ease-in'),
            frame(.87, cx + 7, cy - 3, departure, -14, 1.24, 1, 'cubic-bezier(.48,0,.8,.55)'),
            frame(.98, cx + (to.x - cx) * .82, cy + (to.y - cy) * .82, departure, -39, .24),
            frame(1, to.x, to.y, departure, -43, .035, 0)
        ];

        rocket.style.setProperty('--flight-time', DURATION + 'ms');
        rocket.style.visibility = 'visible';
        rocket.classList.add('is-flying');
        flight = rocket.animate(frames, { duration: DURATION, fill: 'both' });
        flight.onfinish = () => {
            rocket.style.visibility = 'hidden';
            rocket.classList.remove('is-flying');
            flight.cancel();
            flight = null;
        };
    }

    document.addEventListener('visibilitychange', () => {
        rocket.classList.toggle('is-paused', document.hidden);
        if (document.hidden) {
            if (flight) flight.pause();
            return;
        }

        if (flight) flight.play();
        else scheduleFlight(1200);
    });

    window.addEventListener('resize', () => {
        if (isMobile()) {
            clearFlight();
            return;
        }
        if (flightStarted) return;
        clearFlight();
        resizeTimer = window.setTimeout(() => scheduleFlight(800), 250);
    });

    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
            clearFlight();
            return;
        }

        scheduleFlight(1200);
    });

    const siteDataPromise = window.tmkSiteDataPromise || fetch('content/site-data.json')
        .then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        });

    siteDataPromise
        .then(content => {
            rocketEnabled = content?.features?.rocketEnabled !== false;
            scheduleFlight(1400);
        })
        .catch(error => {
            if (location.protocol === 'file:') {
                rocketEnabled = true;
                scheduleFlight(1400);
            } else console.warn('Не удалось загрузить настройку ракеты:', error);
        });
});
