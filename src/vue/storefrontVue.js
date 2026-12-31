import { createApp, h, onMounted, onUnmounted, ref } from 'vue';

const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function mountStorefrontVue(el) {
    const app = createApp({
        name: 'HridvedVueScrollMotion',
        setup() {
            const progress = ref(0);
            let observer = null;
            let mutationObserver = null;

            const updateProgress = () => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                progress.value = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
            };

            const revealNode = (node) => {
                if (prefersReducedMotion()) {
                    node.classList.add('vue-revealed');
                    return;
                }
                observer?.observe(node);
                const rect = node.getBoundingClientRect();
                if (rect.top < window.innerHeight * 0.92) {
                    node.classList.add('vue-revealed');
                }
            };

            const scanRevealNodes = () => {
                document.querySelectorAll('[data-vue-reveal]:not(.vue-revealed)').forEach(revealNode);
            };

            onMounted(() => {
                updateProgress();
                window.addEventListener('scroll', updateProgress, { passive: true });

                if (!prefersReducedMotion()) {
                    observer = new IntersectionObserver(
                        (entries) => {
                            entries.forEach((entry) => {
                                if (entry.isIntersecting) {
                                    entry.target.classList.add('vue-revealed');
                                }
                            });
                        },
                        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
                    );
                }

                scanRevealNodes();
                mutationObserver = new MutationObserver(scanRevealNodes);
                mutationObserver.observe(document.body, { childList: true, subtree: true });
            });

            onUnmounted(() => {
                window.removeEventListener('scroll', updateProgress);
                observer?.disconnect();
                mutationObserver?.disconnect();
            });

            return () =>
                h('div', { class: 'vue-scroll-chrome', 'aria-hidden': 'true' }, [
                    h('div', {
                        class: 'vue-scroll-progress',
                        style: { width: `${progress.value}%` },
                    }),
                ]);
        },
    });

    app.mount(el);
    return app;
}
