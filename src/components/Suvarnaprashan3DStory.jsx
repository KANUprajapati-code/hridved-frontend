import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useScroll, useMotionValueEvent } from 'framer-motion';
import { ShieldCheck, Sparkles, Droplets, Heart, ArrowRight, Play, Pause } from 'lucide-react';
import { prefetchProductDetail, seedProductPreview } from '../utils/productCache';

const STORY_STEPS = [
    {
        id: 'open',
        step: '01',
        label: 'Bottle Opens',
        timeLabel: '0–2s',
        seekTime: 0.1,
        title: 'Fresh Prantij Bottle Unseals.',
        desc: 'Our sealed amber glass dropper bottle protects pure 24K Swarna Bhasma, Kashmiri Saffron & Brahmi infused in A2 Gir cow ghee.',
        highlightValue: 'Ayush GMP Batch',
    },
    {
        id: 'drop',
        step: '02',
        label: 'Drop Releases',
        timeLabel: '2–4s',
        seekTime: 2.1,
        title: 'Pure Golden Drop Forms Cleanly.',
        desc: 'A calibrated glass dropper releases gentle golden drops — zero synthetic preservatives and zero artificial sweeteners.',
        highlightValue: 'Measured Drops',
    },
    {
        id: 'maa',
        step: '03',
        label: 'Maa Gives Drops',
        timeLabel: '4–6.5s',
        seekTime: 4.2,
        title: 'Maa’s Loving Morning Care.',
        desc: 'Each morning, just a drop given lovingly by Maa creates a gentle, comforting daily Ayurvedic routine for your child.',
        highlightValue: 'Gentle Formulation',
    },
    {
        id: 'care',
        step: '04',
        label: 'Daily Care',
        timeLabel: '6.5–8s',
        seekTime: 6.6,
        title: 'Wholesome Everyday Nourishment.',
        desc: 'Crafted from classical Ayurvedic texts to support natural daily wellness, balanced digestion, and growing vitality.',
        highlightValue: '24K Swarna · Brahmi',
    },
];

const VIDEO_URL = '/videos/story.mp4';
const POSTER_URL = '/videos/story-poster.jpg';

const getStageFromTime = (t) => {
    if (t < 2) return 0;
    if (t < 4) return 1;
    if (t < 6.5) return 2;
    return 3;
};

/**
 * Zero-buffering Scroll-Controlled MP4 Story Section:
 * - Lazy-fetches the all-keyframe (-g 1) 884 KB MP4 once into a RAM Blob URL so scrubbing never triggers network buffering
 * - Uses strict single-in-flight seeked gating (zero Chromium media decoder queue thrashing)
 * - Syncs 4 exact tabs: 0-2s, 2-4s, 4-6.5s, 6.5-8s
 */
const Suvarnaprashan3DStory = ({ product, onAddToCart }) => {
    const sectionRef = useRef(null);
    const videoRef = useRef(null);

    const activeStageRef = useRef(0);
    const isPlayingRef = useRef(false);
    const isSeekingRef = useRef(false);
    const pendingSeekRef = useRef(null);
    const lastDispatchedSeekRef = useRef(0);
    const blobUrlRef = useRef(null);

    const [activeStage, setActiveStage] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
    const [videoSrc, setVideoSrc] = useState('');

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end end'],
    });

    const updateActiveTabForTime = (timeSec) => {
        const nextStage = getStageFromTime(timeSec);
        if (nextStage !== activeStageRef.current) {
            activeStageRef.current = nextStage;
            setActiveStage(nextStage);
        }
    };

    // Single-in-flight seek gate so Chrome never queues conflicting decoder flushes
    const requestSeek = (targetTime) => {
        const video = videoRef.current;
        if (!video || video.readyState < 1) {
            pendingSeekRef.current = targetTime;
            return;
        }
        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
        const clamped = Math.max(0, Math.min(dur - 0.04, targetTime));

        if (isSeekingRef.current) {
            pendingSeekRef.current = clamped;
            return;
        }
        if (Math.abs(clamped - lastDispatchedSeekRef.current) < 0.04) return;

        isSeekingRef.current = true;
        lastDispatchedSeekRef.current = clamped;
        pendingSeekRef.current = null;
        video.currentTime = clamped;
    };

    const handleVideoSeeked = () => {
        isSeekingRef.current = false;
        const queued = pendingSeekRef.current;
        if (queued !== null && !isPlayingRef.current) {
            pendingSeekRef.current = null;
            if (Math.abs(queued - lastDispatchedSeekRef.current) >= 0.04) {
                requestSeek(queued);
            }
        }
    };

    // Lazy trigger when user scrolls near section
    useEffect(() => {
        const sectionEl = sectionRef.current;
        if (!sectionEl || shouldLoadVideo) return undefined;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setShouldLoadVideo(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '500px 0px' }
        );
        observer.observe(sectionEl);
        return () => observer.disconnect();
    }, [shouldLoadVideo]);

    // Pre-buffer full all-keyframe video cleanly into memory Blob URL once lazy-loaded (0 buffering!)
    useEffect(() => {
        if (!shouldLoadVideo || videoSrc) return undefined;
        let cancelled = false;
        const controller = new AbortController();

        fetch(VIDEO_URL, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error('Video fetch failed');
                return res.blob();
            })
            .then((blob) => {
                if (cancelled) return;
                const objectUrl = URL.createObjectURL(blob);
                blobUrlRef.current = objectUrl;
                // Don't interrupt active playback if user already hit Play Story
                if (!isPlayingRef.current) {
                    setVideoSrc(objectUrl);
                }
            })
            .catch(() => {
                if (!cancelled) setVideoSrc(VIDEO_URL);
            });

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [shouldLoadVideo, videoSrc]);

    useEffect(() => {
        return () => {
            if (blobUrlRef.current) {
                URL.revokeObjectURL(blobUrlRef.current);
                blobUrlRef.current = null;
            }
        };
    }, []);

    // Scroll controls video position smoothly frame-by-frame
    useMotionValueEvent(scrollYProgress, 'change', (latest) => {
        if (isPlayingRef.current) return;
        const video = videoRef.current;
        const dur = video && Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
        const targetSec = Math.max(0, Math.min(dur - 0.04, latest * dur));
        updateActiveTabForTime(targetSec);
        requestSeek(targetSec);
    });

    const handleVideoTimeUpdate = () => {
        const video = videoRef.current;
        if (!video) return;
        if (isPlayingRef.current) {
            lastDispatchedSeekRef.current = video.currentTime;
            updateActiveTabForTime(video.currentTime);
        }
    };

    const handleVideoEnded = () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
        updateActiveTabForTime(7.9);
    };

    const handleTogglePlayStory = () => {
        if (!shouldLoadVideo) setShouldLoadVideo(true);
        const video = videoRef.current;
        if (!video) return;

        const targetUrl = blobUrlRef.current || VIDEO_URL;
        if (!video.getAttribute('src')) {
            video.src = targetUrl;
            video.load();
            setVideoSrc(targetUrl);
        }

        isSeekingRef.current = false;
        pendingSeekRef.current = null;

        if (isPlayingRef.current) {
            video.pause();
            isPlayingRef.current = false;
            setIsPlaying(false);
            return;
        }

        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
        if (video.currentTime >= dur - 0.25) {
            video.currentTime = 0;
            lastDispatchedSeekRef.current = 0;
            updateActiveTabForTime(0);
        }

        isPlayingRef.current = true;
        setIsPlaying(true);
        video.play().catch(() => {
            isPlayingRef.current = false;
            setIsPlaying(false);
        });
    };

    const handleJumpStage = (idx) => {
        if (!shouldLoadVideo) setShouldLoadVideo(true);
        const step = STORY_STEPS[idx] || STORY_STEPS[0];
        const video = videoRef.current;

        const targetUrl = blobUrlRef.current || VIDEO_URL;
        if (video && !video.getAttribute('src')) {
            video.src = targetUrl;
            video.load();
            setVideoSrc(targetUrl);
        }

        isPlayingRef.current = false;
        setIsPlaying(false);
        activeStageRef.current = idx;
        setActiveStage(idx);

        if (video) {
            video.pause();
            isSeekingRef.current = false;
            pendingSeekRef.current = null;
            requestSeek(step.seekTime);
        } else {
            pendingSeekRef.current = step.seekTime;
        }
    };

    const currentStep = STORY_STEPS[activeStage] || STORY_STEPS[0];
    const safeProduct = product || {
        _id: '69999d3f601a51e1407f45cc',
        name: 'HRIDVED SUVRNAPRASAN DROP 15ML',
        price: 899,
        mrp: 999,
        image: '/images/stitch/image_2.png',
    };

    return (
        <section
            ref={sectionRef}
            className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 min-h-[155vh] lg:min-h-[195vh]"
            aria-label="Suvarnaprashan Ritual Story"
        >
            <div className="sticky top-16 sm:top-20 lg:top-24 rounded-2xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant shadow-sm p-4 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
                    <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary uppercase tracking-wider">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Scroll-Controlled Story • 8s Ritual
                        </span>
                        <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                            From Real Suvarnaprashan Bottle to Maa’s Daily Care
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={handleTogglePlayStory}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer shrink-0"
                    >
                        {isPlaying ? (
                            <>
                                <Pause className="w-3.5 h-3.5 fill-current" /> Pause Story
                            </>
                        ) : (
                            <>
                                <Play className="w-3.5 h-3.5 fill-current" /> Play Story
                            </>
                        )}
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
                    <div className="lg:col-span-7 flex flex-col gap-2">
                        <div className="relative rounded-xl overflow-hidden bg-[#EDE9DF] border border-light-outline-variant aspect-video w-full flex items-center justify-center shadow-sm">
                            <video
                                ref={videoRef}
                                src={videoSrc || undefined}
                                poster={POSTER_URL}
                                muted
                                playsInline
                                preload={videoSrc ? 'auto' : 'none'}
                                onSeeked={handleVideoSeeked}
                                onTimeUpdate={handleVideoTimeUpdate}
                                onEnded={handleVideoEnded}
                                onLoadedMetadata={() => {
                                    isSeekingRef.current = false;
                                    if (pendingSeekRef.current !== null && !isPlayingRef.current) {
                                        const t = pendingSeekRef.current;
                                        pendingSeekRef.current = null;
                                        requestSeek(t);
                                    }
                                }}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <p className="font-body text-xs text-light-on-surface-variant">
                            AI-generated animation. Consult an Ayurvedic doctor before use.
                        </p>
                    </div>

                    <div className="lg:col-span-5 flex flex-col gap-4">
                        <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Story Steps">
                            {STORY_STEPS.map((st, idx) => {
                                const isActive = activeStage === idx;
                                return (
                                    <button
                                        key={st.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => handleJumpStage(idx)}
                                        className={`px-1.5 sm:px-2 py-2 rounded-lg text-center border transition-colors cursor-pointer ${
                                            isActive
                                                ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                                                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                                        }`}
                                    >
                                        <span className="block font-mono text-[10px] opacity-80">
                                            {st.step}
                                        </span>
                                        <span className="block font-label text-[10px] sm:text-[11px] truncate">
                                            {st.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                                    {activeStage === 0 && <Sparkles className="w-3.5 h-3.5" />}
                                    {activeStage === 1 && <Droplets className="w-3.5 h-3.5" />}
                                    {activeStage === 2 && <Heart className="w-3.5 h-3.5" />}
                                    {activeStage === 3 && <ShieldCheck className="w-3.5 h-3.5" />}
                                    Step {currentStep.step} • {currentStep.highlightValue}
                                </span>
                                <span className="font-mono text-[11px] text-light-on-surface-variant">
                                    {currentStep.timeLabel}
                                </span>
                            </div>

                            <h3 className="font-headline text-xl sm:text-2xl text-light-on-surface">
                                {currentStep.title}
                            </h3>
                            <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant">
                                {currentStep.desc}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-light-outline-variant">
                                <button
                                    type="button"
                                    onClick={(e) => onAddToCart(e, safeProduct)}
                                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                                >
                                    <span>Add Drops • ₹{Number(safeProduct.price || 899).toLocaleString('en-IN')}</span>
                                </button>
                                <Link
                                    to={`/product/${safeProduct._id}`}
                                    onMouseEnter={() => prefetchProductDetail(safeProduct._id, safeProduct)}
                                    onClick={() => seedProductPreview(safeProduct)}
                                    className="inline-flex items-center gap-1 px-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-surface-container transition-colors"
                                >
                                    <span>Details</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Suvarnaprashan3DStory;
