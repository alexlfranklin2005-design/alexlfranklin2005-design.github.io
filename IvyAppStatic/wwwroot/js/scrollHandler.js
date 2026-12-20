export function playVideo(videoEl) {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.play().catch(() => { /* autoplay blocked: poster stays visible */ });
}

export function init(dotNetRef, stageEl, panelEl) {
    let lastCall = 0;
    let startY = 0;
    let lastY = 0;

    const handler = {
        processScrollIntent: function (deltaY, e) {
            const isOpen = panelEl.classList.contains('open');

            // Check both stageEl and any outer document scroll so closing triggers reliably
            const docScrollTop = window.scrollY || document.documentElement.scrollTop || 0;
            const isAtTop = stageEl.scrollTop <= 0 && docScrollTop <= 0;

            // Block native scroll if the panel is NOT open,
            // OR if it IS open but we are at the very top and trying to scroll up to close it.
            if (!isOpen || (isAtTop && deltaY < 0)) {
                if (e.cancelable) {
                    e.preventDefault();
                }

                // Throttle requests to Blazor to maintain 60fps performance
                const now = Date.now();
                if (now - lastCall > 20) {
                    dotNetRef.invokeMethodAsync('OnWheelDelta', deltaY);
                    lastCall = now;
                }
            }
        },
        handleWheel: function (e) {
            handler.processScrollIntent(e.deltaY, e);
        },
        handleTouchStart: function (e) {
            startY = e.touches[0].clientY;
            lastY = startY;
        },
        handleTouchMove: function (e) {
            const currentY = e.touches[0].clientY;
            const deltaY = lastY - currentY; // Positive = scrolling down
            lastY = currentY;
            handler.processScrollIntent(deltaY, e);
        },
        resetScroll: function () {
            const scrollToTop = () => {
                stageEl.scrollTop = 0;
                stageEl.scrollTo({ top: 0, left: 0, behavior: 'instant' });

                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                document.documentElement.scrollTop = 0;
                document.body.scrollTop = 0;

                if (panelEl) panelEl.scrollTop = 0;

                // Also reset any scrollable parent wrapper (e.g., MainLayout <main>)
                let parent = stageEl.parentElement;
                while (parent) {
                    if (parent.scrollTop > 0) {
                        parent.scrollTop = 0;
                    }
                    parent = parent.parentElement;
                }
            };

            scrollToTop();
            // Run once more after Blazor re-renders the expanded photo-stage
            requestAnimationFrame(scrollToTop);
        }
    };

    // passive: false is required to allow us to use e.preventDefault()
    stageEl.addEventListener('wheel', handler.handleWheel, { passive: false });
    stageEl.addEventListener('touchstart', handler.handleTouchStart, { passive: true });
    stageEl.addEventListener('touchmove', handler.handleTouchMove, { passive: false });

    return {
        dispose: () => {
            stageEl.removeEventListener('wheel', handler.handleWheel);
            stageEl.removeEventListener('touchstart', handler.handleTouchStart);
            stageEl.removeEventListener('touchmove', handler.handleTouchMove);
        },
        resetScroll: handler.resetScroll
    };
}