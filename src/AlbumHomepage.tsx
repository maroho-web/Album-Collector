import { useEffect, useRef, useState, type Ref } from "react";

type Rarity = "common" | "rare" | "epic";
type Album = { title: string; artist: string; colors: string; mark: string; track?: string; rarity: Rarity };
type RecordCase = {
    id: string;
    title: string;
    genre: string;
    finish: string;
    swatch: string;
    tint: string | null;
    albums: Album[];
};

const vinylAlbums: Album[] = [
    { title: "After Hours", artist: "The Weeknd", colors: "bg-stage text-paper", mark: "✷", rarity: "common" },
    { title: "Currents", artist: "Tame Impala", colors: "bg-slate text-page", mark: "◉", rarity: "common" },
    { title: "The Dark Side of the Moon", artist: "Pink Floyd", colors: "bg-page text-signal", mark: "△", rarity: "rare" },
    { title: "Selected Ambient Works", artist: "Aphex Twin", colors: "bg-paper text-page", mark: "λ", rarity: "common" },
    { title: "Discovery", artist: "Daft Punk", colors: "bg-signal text-page", mark: "✧", rarity: "common" },
    { title: "Abbey Road", artist: "The Beatles", colors: "bg-panel text-paper", mark: "╱", rarity: "epic" },
    { title: "Nevermind", artist: "Nirvana", colors: "bg-stage text-paper", mark: "≈", rarity: "rare" },
    { title: "DAMN.", artist: "Kendrick Lamar", colors: "bg-paper text-page", mark: "!", rarity: "common" },
    { title: "In Rainbows", artist: "Radiohead", colors: "bg-sleeve text-page", mark: "✺", rarity: "common" },
];

const cases: RecordCase[] = [
    {
        id: "01", title: "The Vinyl Crate", genre: "Across the genres", finish: "Walnut", swatch: "#93644c", tint: null,
        albums: vinylAlbums,
    },
    {
        id: "02", title: "Blue Hour", genre: "Pop hits", finish: "Petrol blue", swatch: "#65a5b5", tint: "#368aa0",
        albums: [
            { title: "1989", artist: "Taylor Swift", track: "Blank Space", colors: "bg-signal text-page", mark: "◒", rarity: "epic" },
            { title: "Future Nostalgia", artist: "Dua Lipa", track: "Levitating", colors: "bg-stage text-paper", mark: "╱", rarity: "common" },
            { title: "Short n’ Sweet", artist: "Sabrina Carpenter", track: "Espresso", colors: "bg-paper text-page", mark: "✦", rarity: "common" },
            { title: "HIT ME HARD AND SOFT", artist: "Billie Eilish", track: "BIRDS OF A FEATHER", colors: "bg-slate text-page", mark: "◫", rarity: "rare" },
            { title: "thank u, next", artist: "Ariana Grande", track: "7 rings", colors: "bg-sleeve text-page", mark: "✷", rarity: "common" },
            { title: "SOUR", artist: "Olivia Rodrigo", track: "drivers license", colors: "bg-panel text-paper", mark: "◐", rarity: "common" },
        ],
    },
    {
        id: "03", title: "After Dark", genre: "Dance & EDM hits", finish: "Oxblood", swatch: "#b96f83", tint: "#b44a69",
        albums: [
            { title: "Random Access Memories", artist: "Daft Punk", track: "Get Lucky", colors: "bg-panel text-paper", mark: "◇", rarity: "epic" },
            { title: "18 Months", artist: "Calvin Harris", track: "Feel So Close", colors: "bg-page text-signal", mark: "✹", rarity: "common" },
            { title: "True", artist: "Avicii", track: "Wake Me Up", colors: "bg-sleeve text-page", mark: "▵", rarity: "rare" },
            { title: "Nothing but the Beat", artist: "David Guetta", track: "Titanium", colors: "bg-stage text-paper", mark: "✚", rarity: "common" },
            { title: "Clarity", artist: "Zedd", track: "Clarity", colors: "bg-paper text-page", mark: "◉", rarity: "common" },
            { title: "Memories…Do Not Open", artist: "The Chainsmokers", track: "Something Just Like This", colors: "bg-signal text-page", mark: "✧", rarity: "common" },
        ],
    },
];
const catalog = cases.flatMap((recordCase) => recordCase.albums);

const reelLaps = 4;
const previewIdleDelay = 3000;
const previewMsPerAlbum = 4400;
const rarityDetails: Record<Rarity, { label: string; odds: string; badge: string }> = {
    common: { label: "Common", odds: "70%", badge: "border-edge bg-stage text-paper" },
    rare: { label: "Rare", odds: "25%", badge: "border-signal bg-signal/15 text-sleeve" },
    epic: { label: "Epic", odds: "5%", badge: "border-[#a98ac4] bg-[#a98ac4]/15 text-[#d8c4e8]" },
};
const reelPosition = (index: number) =>
    `translateX(calc(var(--reel-step) * ${-index} - var(--reel-cover) / 2))`;

const primaryButton = "inline-flex min-h-11 items-center justify-center gap-3 rounded-md bg-signal px-5 text-sm font-bold text-backdrop aria-disabled:cursor-wait [&:not([aria-disabled=true])]:hover:bg-paper";
const outlineButton = "inline-flex min-h-11 items-center justify-center rounded-md border border-paper bg-panel px-4 text-sm font-semibold text-paper hover:bg-stage";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";
const navLink = `flex min-h-11 items-center border-b-2 border-transparent hover:text-paper aria-[current=page]:border-paper aria-[current=page]:text-paper sm:min-h-14 ${focusRing}`;

function Cover({ album, className }: { album: Album; className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={`relative grid aspect-square shrink-0 place-items-center overflow-hidden rounded-sm border border-paper/20 ${album.colors} ${className ?? ""}`}
        >
            <span className="absolute inset-[13%] rounded-full border border-current opacity-30" />
            <span className="relative leading-none">{album.mark}</span>
        </div>
    );
}

function FeaturedTrack({ track }: { track?: string }) {
    return track ? <p className="mt-1 text-sm leading-snug text-signal">Featured song: “{track}”</p> : null;
}

function RarityBadge({ rarity, showOdds = false }: { rarity: Rarity; showOdds?: boolean }) {
    const details = rarityDetails[rarity];
    return (
        <span className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-wider ${details.badge}`}>
      {details.label}{showOdds ? ` · ${details.odds}` : ""}
    </span>
    );
}

function VinylIllustration({ sleeve }: { sleeve: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 440 280" className="mx-auto w-full max-w-sm">
            <path d="M20 245h400M62 258h316" fill="none" stroke="var(--color-signal)" strokeWidth="1" />
            <rect x="113" y="39" width="186" height="187" rx="5" fill={sleeve} />
            <path d="M132 207V58h148M132 191h64" fill="none" stroke="var(--color-page)" strokeWidth="1.5" />
            <circle cx="285" cy="137" r="107" fill="var(--color-page)" />
            {[47, 58, 69, 80, 91, 99].map((radius) => (
                <circle key={radius} cx="285" cy="137" r={radius} fill="none" stroke="var(--color-edge)" />
            ))}
            <circle cx="285" cy="137" r="37" fill="var(--color-signal)" />
            <circle cx="285" cy="137" r="4" fill="var(--color-page)" />
            <path d="M271 120h28m-28 34h28" stroke="var(--color-page)" strokeWidth="1.5" />
            <path d="M71 86v22m-11-11h22M408 195v16m-8-8h16" stroke="var(--color-paper)" strokeWidth="2" />
        </svg>
    );
}

function CrateArtwork({ recordCase }: { recordCase: (typeof cases)[number] }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className="relative mx-auto grid aspect-video w-full max-w-[52rem] place-items-center overflow-hidden">
            {failed ? (
                <VinylIllustration sleeve={recordCase.tint ? recordCase.swatch : "var(--color-sleeve)"} />
            ) : (
                <div className="relative isolate size-full [mask-image:radial-gradient(ellipse_75%_78%_at_50%_49%,black_48%,transparent_84%)]">
                    <img
                        src={`${import.meta.env.BASE_URL}wooden-record-crate.png`}
                        alt={`An open ${recordCase.finish.toLowerCase()} record case with a black vinyl disc floating above it`}
                        width={1536}
                        height={864}
                        onError={() => setFailed(true)}
                        className="size-full object-contain"
                    />
                    {recordCase.tint && (
                        <svg aria-hidden="true" viewBox="0 0 1536 864" className="pointer-events-none absolute inset-0 size-full mix-blend-color">
                            <path fill={recordCase.tint} d="M436 164H604A161 160 0 1 0 910 164H1097L1100 435H433Z M332 564L375 531V562H1150V531L1193 564V749H332Z" />
                        </svg>
                    )}
                </div>
            )}
        </div>
    );
}

function CaseShelf({ selectedId, onSelect }: { selectedId: string; onSelect: (index: number) => void }) {
    return (
        <section aria-labelledby="shelf-title" className="border-t border-edge/50 pb-6 pt-4 sm:pb-8 sm:pt-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id="shelf-title" className="text-base font-semibold uppercase tracking-widest">Choose a case</h2>
                <p className="text-sm text-signal">{cases.length} demo cases</p>
            </div>
            <ul className="grid gap-2 sm:grid-cols-3 sm:gap-3">
                {cases.map((recordCase, index) => {
                    const isSelected = recordCase.id === selectedId;
                    return (
                        <li key={recordCase.id}>
                            <button
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => onSelect(index)}
                                className={`flex h-full min-h-11 w-full items-start gap-3 rounded-lg border p-3 text-left hover:border-paper hover:bg-stage ${focusRing} ${isSelected ? "border-signal bg-panel ring-1 ring-inset ring-signal" : "border-edge/55 bg-page"}`}
                            >
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-md border border-edge/55 bg-backdrop">
                  <svg viewBox="0 0 32 32" className="size-8" fill="none">
                    <path d="M12 10V7a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3" stroke="var(--color-signal)" strokeWidth="1.5" />
                    <rect x="4" y="10" width="24" height="16" rx="2" fill={recordCase.swatch} />
                    <path d="M4 16h24m-18-3v6m12-6v6" stroke="var(--color-backdrop)" strokeWidth="1.5" />
                  </svg>
                </span>
                                <span className="min-w-0">
                  <span className="block font-mono text-xs uppercase tracking-wider text-signal">Case {recordCase.id}{isSelected && <span aria-hidden="true"> · Selected</span>}</span>
                  <span className="mt-1 block text-sm font-bold text-paper">{recordCase.title}</span>
                  <span className="mt-0.5 block text-sm text-signal">{recordCase.genre} · {recordCase.albums.length} records</span>
                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

function RecordGroup({ caseId, title, records }: { caseId: string; title: "Collected" | "Missing"; records: Album[] }) {
    const isCollected = title === "Collected";
    const headingId = `collection-case-${caseId}-${title.toLowerCase()}`;

    return (
        <section aria-labelledby={headingId}>
            <div className="mb-3 flex items-center gap-3">
                <h3 id={headingId} className="text-sm font-semibold uppercase tracking-wider">{title}</h3>
                <span className="rounded-full border border-edge px-2.5 py-0.5 font-mono text-sm text-signal">{records.length}</span>
                <span aria-hidden="true" className="h-px flex-1 bg-edge/50" />
            </div>
            {records.length > 0 ? (
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {records.map((album) => (
                        <li
                            key={album.title}
                            aria-label={`${album.title} by ${album.artist}: ${isCollected ? "collected" : "missing"}`}
                            className={`flex min-w-0 items-center gap-3 rounded-lg border p-3 ${isCollected ? "border-signal/55 bg-panel shadow-sm" : "border-edge/25 bg-backdrop/80"}`}
                        >
                            <Cover album={album} className={`w-11 text-xl ${isCollected ? "" : "brightness-[.45] saturate-[.3]"}`} />
                            <div className="min-w-0 flex-1">
                                <p className={`text-sm font-semibold leading-snug ${isCollected ? "text-paper" : "text-slate"}`}>{album.title}</p>
                                <p className={`mt-0.5 text-sm ${isCollected ? "text-signal" : "text-edge"}`}>{album.artist}</p>
                                <span className={`mt-2 inline-flex rounded-full border px-2 py-0.5 font-mono text-[0.625rem] font-semibold uppercase tracking-wider ${isCollected ? "border-signal/60 bg-signal/10 text-sleeve" : "border-edge/40 bg-backdrop text-edge"}`}>
                  {isCollected ? "Collected" : "Missing"}
                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-signal">{isCollected ? "No records collected from this case yet." : "You’ve collected every record in this case."}</p>
            )}
        </section>
    );
}

function CollectionCase({ recordCase, owned }: { recordCase: (typeof cases)[number]; owned: Set<Album> }) {
    const headingId = `collection-case-${recordCase.id}`;
    const collected = recordCase.albums.filter((album) => owned.has(album));
    const missing = recordCase.albums.filter((album) => !owned.has(album));

    return (
        <section
            aria-labelledby={headingId}
            className="overflow-hidden rounded-xl border bg-page shadow-lg"
            style={{
                borderColor: `color-mix(in srgb, ${recordCase.swatch} 70%, var(--color-edge))`,
                background: `linear-gradient(180deg, color-mix(in srgb, ${recordCase.swatch} 10%, var(--color-page)) 0%, var(--color-page) 45%)`,
                boxShadow: `0 12px 28px color-mix(in srgb, ${recordCase.swatch} 12%, transparent)`,
            }}
        >
            <header
                className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b px-4 py-4 sm:px-6"
                style={{
                    borderColor: `color-mix(in srgb, ${recordCase.swatch} 65%, var(--color-edge))`,
                    background: `linear-gradient(90deg, color-mix(in srgb, ${recordCase.swatch} 48%, var(--color-panel)), color-mix(in srgb, ${recordCase.swatch} 18%, var(--color-panel)))`,
                }}
            >
                <div>
                    <p className="font-mono text-sm text-paper/80">Case {recordCase.id} · {recordCase.genre}</p>
                    <h2 id={headingId} className="mt-0.5 text-lg font-bold tracking-tight">{recordCase.title}</h2>
                </div>
                <p
                    className="rounded-full border px-3 py-1 text-sm font-semibold tabular-nums text-paper"
                    style={{
                        borderColor: `color-mix(in srgb, ${recordCase.swatch} 45%, var(--color-paper))`,
                        backgroundColor: `color-mix(in srgb, ${recordCase.swatch} 25%, var(--color-backdrop))`,
                    }}
                >
                    {collected.length} of {recordCase.albums.length} collected
                </p>
            </header>
            <div className="space-y-4 p-4 sm:px-6">
                <RecordGroup caseId={recordCase.id} title="Collected" records={collected} />
                <RecordGroup caseId={recordCase.id} title="Missing" records={missing} />
            </div>
        </section>
    );
}

function CollectionPage({ collection, headingRef }: { collection: Album[]; headingRef: Ref<HTMLHeadingElement> }) {
    const owned = new Set(collection);

    return (
        <main aria-labelledby="collection-title" className="mx-auto max-w-5xl space-y-7 px-3 py-6 sm:px-8 sm:py-9">
            <div className="rounded-xl border border-edge/55 bg-page p-4 sm:p-6">
                <p className="font-mono text-sm uppercase tracking-wider text-signal">All cases / Vinyl series</p>
                <h1 id="collection-title" ref={headingRef} tabIndex={-1} className={`mt-1 w-fit text-2xl font-bold tracking-tight sm:text-3xl ${focusRing}`}>Your collection</h1>
                <p className="mt-2 text-sm text-signal">Records you collect stay here until you reload the page.</p>
                <div className="mt-5 max-w-lg">
                    <div id="collection-progress" className="text-sm font-semibold tabular-nums">{owned.size} of {catalog.length} records collected</div>
                    <progress
                        aria-labelledby="collection-progress"
                        value={owned.size}
                        max={catalog.length}
                        className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-stage [&::-moz-progress-bar]:bg-signal [&::-webkit-progress-bar]:bg-stage [&::-webkit-progress-value]:bg-signal"
                    />
                </div>
            </div>
            {cases.map((recordCase) => <CollectionCase key={recordCase.id} recordCase={recordCase} owned={owned} />)}
        </main>
    );
}

export default function AlbumHomepage() {
    const [isCollectionPage, setIsCollectionPage] = useState(() => window.location.hash === "#collection");
    const [caseIndex, setCaseIndex] = useState(0);
    const [selected, setSelected] = useState(4);
    const [opened, setOpened] = useState(false);
    const [spinning, setSpinning] = useState(false);
    const [previewPaused, setPreviewPaused] = useState(false);
    const [previewMoving, setPreviewMoving] = useState(false);
    const [collection, setCollection] = useState<Album[]>([]);
    const contentsDialog = useRef<HTMLDialogElement>(null);
    const contentsButton = useRef<HTMLButtonElement>(null);
    const caseHeading = useRef<HTMLHeadingElement>(null);
    const collectionHeading = useRef<HTMLHeadingElement>(null);
    const previousPage = useRef(isCollectionPage);
    const previousCase = useRef(caseIndex);
    const reelViewport = useRef<HTMLDivElement>(null);
    const reel = useRef<HTMLDivElement>(null);
    const animation = useRef<Animation | null>(null);
    const previewAnimation = useRef<Animation | null>(null);
    const recordCase = cases[caseIndex];
    const { albums } = recordCase;
    const reelLength = albums.length * (reelLaps + 4);
    const center = albums.length + selected;
    const active = albums[selected];
    const collected = collection.includes(active);

    useEffect(() => () => animation.current?.cancel(), []);

    useEffect(() => {
        const viewport = reelViewport.current;
        const track = reel.current;
        if (isCollectionPage || !viewport || !track) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const covers = Array.from(track.querySelectorAll<HTMLElement>("[data-reel-cover]"));
        let frame = 0;

        function updateCoverScale() {
            const viewportCenter = viewport!.getBoundingClientRect().left + viewport!.clientWidth / 2;
            const focusDistance = Math.max(viewport!.clientWidth * 0.22, 110);

            for (const cover of covers) {
                const bounds = cover.getBoundingClientRect();
                const distance = Math.abs(bounds.left + bounds.width / 2 - viewportCenter);
                const proximity = Math.max(0, 1 - distance / focusDistance);
                const easedProximity = proximity * proximity * (3 - 2 * proximity);
                cover.style.transform = reducedMotion.matches ? "scale(1)" : `scale(${1 + easedProximity * 0.14})`;
                cover.style.zIndex = String(Math.round(easedProximity * 10));
            }

            frame = window.requestAnimationFrame(updateCoverScale);
        }

        updateCoverScale();
        return () => {
            window.cancelAnimationFrame(frame);
            for (const cover of covers) {
                cover.style.transform = "";
                cover.style.zIndex = "";
            }
        };
    }, [caseIndex, center, isCollectionPage, reelLength]);

    useEffect(() => {
        if (isCollectionPage || spinning || !reel.current?.animate) return;

        const preview = reel.current.animate(
            [{ transform: reelPosition(center) }, { transform: reelPosition(center + albums.length) }],
            { duration: albums.length * previewMsPerAlbum, iterations: Infinity },
        );
        preview.pause();
        preview.currentTime = 0;
        previewAnimation.current = preview;

        return () => {
            preview.cancel();
            previewAnimation.current = null;
        };
    }, [albums.length, caseIndex, center, isCollectionPage, spinning]);

    useEffect(() => {
        setPreviewMoving(false);
        const preview = previewAnimation.current;
        if (!preview) return;
        if (previewPaused) {
            preview.pause();
            return;
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const listeners = new AbortController();
        let idleTimer: number | undefined;

        function schedulePreview() {
            window.clearTimeout(idleTimer);
            if (preview?.playState === "running") preview.pause();
            setPreviewMoving(false);
            if (document.hidden || reducedMotion.matches) return;
            idleTimer = window.setTimeout(() => {
                if (!document.hidden && !reducedMotion.matches) {
                    preview?.play();
                    setPreviewMoving(true);
                }
            }, previewIdleDelay);
        }

        const options = { signal: listeners.signal };
        document.addEventListener("visibilitychange", schedulePreview, options);
        reducedMotion.addEventListener("change", schedulePreview, options);
        schedulePreview();

        return () => {
            window.clearTimeout(idleTimer);
            listeners.abort();
        };
    }, [albums.length, caseIndex, center, isCollectionPage, previewPaused, spinning]);

    useEffect(() => {
        function onHashChange() {
            const showCollection = window.location.hash === "#collection";
            if (showCollection && contentsDialog.current?.open) contentsDialog.current.close();
            setIsCollectionPage(showCollection);
        }

        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    useEffect(() => {
        if (previousPage.current === isCollectionPage) return;
        previousPage.current = isCollectionPage;
        const heading = isCollectionPage ? collectionHeading.current : caseHeading.current;
        heading?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [isCollectionPage]);

    useEffect(() => {
        if (previousCase.current === caseIndex) return;
        previousCase.current = caseIndex;
        caseHeading.current?.focus({ preventScroll: true });
        caseHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }, [caseIndex]);

    function selectCase(index: number) {
        if (index === caseIndex) return;
        animation.current?.cancel();
        animation.current = null;
        setCaseIndex(index);
        setSelected(Math.floor(cases[index].albums.length / 2));
        setOpened(false);
        setSpinning(false);
    }

    function openCase() {
        if (animation.current) return;
        const rarityRoll = Math.random();
        const rarity: Rarity = rarityRoll < 0.7 ? "common" : rarityRoll < 0.95 ? "rare" : "epic";
        const candidates = albums
            .map((album, index) => ({ album, index }))
            .filter(({ album }) => album.rarity === rarity);
        const next = candidates[Math.floor(Math.random() * candidates.length)].index;
        const offset = (next - selected + albums.length) % albums.length;
        const finish = () => {
            animation.current = null;
            setSelected(next);
            setOpened(true);
            setSpinning(false);
        };
        if (!reel.current?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            finish();
            return;
        }

        const progress = previewAnimation.current?.effect?.getComputedTiming().progress ?? 0;
        const start = center + progress * albums.length;
        const landing = center + albums.length * reelLaps + offset;
        const spin = reel.current.animate(
            [{ transform: reelPosition(start) }, { transform: reelPosition(landing) }],
            { duration: 3600, easing: "cubic-bezier(0.24, 0.78, 0.45, 1)", fill: "forwards" },
        );
        animation.current = spin;
        setSpinning(true);
        spin.onfinish = () => {
            if (animation.current === spin) finish();
        };
    }

    return (
        <div className="min-h-screen bg-backdrop p-3 text-paper sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl rounded-xl border border-edge/55 bg-[#141d22]">
                <header className="rounded-t-xl border-b border-edge/50 bg-page">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-x-4 sm:px-8">
                        <a href="#cases" className="flex min-h-14 items-center gap-2.5 font-bold tracking-tight sm:text-lg">
                            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-paper bg-page" aria-hidden="true"><span className="size-2 rounded-full bg-paper" /></span>
                            Album Collector
                        </a>
                        <nav aria-label="Main navigation" className="col-span-2 col-start-1 row-start-2 grid grid-cols-2 gap-2 justify-self-center text-sm font-semibold text-signal sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:gap-4 [&>a]:justify-center [&>a]:px-3">
                            <a className={navLink} href="#cases" aria-current={!isCollectionPage ? "page" : undefined}>Cases</a>
                            <a className={navLink} href="#collection" aria-current={isCollectionPage ? "page" : undefined}>Collection</a>
                        </nav>
                    </div>
                </header>

                {isCollectionPage && <CollectionPage collection={collection} headingRef={collectionHeading} />}
                <main hidden={isCollectionPage} className="mx-auto max-w-5xl px-3 sm:px-8">
                    <section aria-labelledby="case-title">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 pb-1 pt-2">
                            <h1 id="case-title" ref={caseHeading} tabIndex={-1} className={`scroll-mt-4 text-lg font-semibold tracking-tight sm:text-xl ${focusRing}`}>{recordCase.title}</h1>
                            <div className="flex flex-wrap items-center gap-x-3">
                                <p className="font-mono text-xs uppercase tracking-wider text-signal">Case {recordCase.id} / Vinyl series</p>
                                <button
                                    type="button"
                                    onClick={() => setPreviewPaused((paused) => !paused)}
                                    className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm text-signal hover:text-paper motion-reduce:hidden ${focusRing}`}
                                >
                                    {previewPaused ? "Resume preview" : "Pause preview"}
                                </button>
                            </div>
                        </div>
                        <div ref={reelViewport} className="relative overflow-hidden border-y border-edge/50 bg-backdrop py-3 [--reel-cover:clamp(3.5rem,8vw,5rem)] [--reel-gap:1rem] [--reel-step:calc(var(--reel-cover)+var(--reel-gap))]">
                            <div aria-hidden="true" className="absolute left-1/2 top-0 z-10 -translate-x-1/2 text-sm leading-none text-paper">▼</div>
                            <div
                                key={`${recordCase.id}-${selected}`}
                                ref={reel}
                                aria-hidden="true"
                                className="ml-[50%] flex w-max gap-(--reel-gap)"
                                style={{ transform: reelPosition(center) }}
                            >
                                {Array.from({ length: reelLength }, (_, i) => {
                                    const album = albums[i % albums.length];
                                    return (
                                        <div
                                            key={i}
                                            data-reel-cover
                                            className="relative w-(--reel-cover) shrink-0 will-change-transform"
                                        >
                                            <Cover album={album} className="w-full text-3xl sm:text-4xl" />
                                        </div>
                                    );
                                })}
                            </div>
                            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-r from-backdrop via-transparent to-backdrop" />
                            {!spinning && !previewMoving && <div aria-hidden="true" className="pointer-events-none absolute inset-y-3 left-1/2 w-(--reel-cover) -translate-x-1/2 rounded-sm ring-2 ring-paper" />}
                        </div>

                        <div className="relative isolate bg-[radial-gradient(ellipse_at_center,#283943,transparent_70%)]">
                            <div className="relative">
                                <CrateArtwork recordCase={recordCase} />
                                <div className="relative mx-auto -mt-3 flex w-[min(100%,25rem)] items-center gap-3 rounded-xl border border-edge bg-page p-3 shadow-lg sm:absolute sm:inset-x-0 sm:bottom-[18%] sm:mt-0 sm:bg-page/95 sm:backdrop-blur-sm">
                                    <Cover key={selected} album={active} className={`w-14 text-3xl sm:w-18 ${opened ? "motion-safe:animate-case-reveal" : ""}`} />
                                    <div className="min-w-0 flex-1" role="status" aria-live="polite">
                                        <p className="font-mono text-xs uppercase tracking-[0.12em] text-signal">{spinning ? "Opening case…" : opened ? "You unboxed" : "Featured record"}</p>
                                        <div key={selected} className={opened ? "motion-safe:animate-case-reveal" : undefined}>
                                            <p className="text-base font-bold text-paper sm:text-lg">{active.title}</p>
                                            <p className="text-sm text-paper">{active.artist}</p>
                                            <FeaturedTrack track={active.track} />
                                            <div className="mt-2"><RarityBadge rarity={active.rarity} /></div>
                                        </div>
                                        {opened && !spinning && (collected ? <p className="mt-2 text-sm font-semibold text-signal">Collected</p> : (
                                            <button type="button" className={`${outlineButton} mt-2`} onClick={() => setCollection((items) => items.includes(active) ? items : [...items, active])}>Collect record</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="relative flex flex-col items-center gap-2 pb-4 pt-4 text-center sm:pt-0">
                                <button type="button" onClick={openCase} aria-disabled={spinning} className={primaryButton}>
                                    {spinning ? "Opening…" : opened ? "Open another case" : "Open demo case"} <span aria-hidden="true">→</span>
                                </button>
                                <button
                                    ref={contentsButton}
                                    type="button"
                                    aria-haspopup="dialog"
                                    aria-controls="contents-dialog"
                                    onClick={() => contentsDialog.current?.showModal()}
                                    className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm text-signal underline decoration-signal/50 underline-offset-4 hover:text-paper hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                                >
                                    Case contents
                                </button>
                                <p className="text-sm text-signal">Free preview · No purchase required</p>
                            </div>
                        </div>
                    </section>

                    <CaseShelf selectedId={recordCase.id} onSelect={selectCase} />

                    <dialog
                        ref={contentsDialog}
                        id="contents-dialog"
                        aria-labelledby="contents-title"
                        aria-describedby="contents-count"
                        onClose={() => contentsButton.current?.focus()}
                        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl flex-col overflow-hidden rounded-xl border border-edge bg-page text-paper shadow-xl open:flex backdrop:bg-backdrop/80"
                    >
                        <div className="flex items-center justify-between gap-3 border-b border-edge/50 p-4 sm:px-6">
                            <div>
                                <h2 id="contents-title" className="text-base font-semibold uppercase tracking-widest">Case contents</h2>
                                <p id="contents-count" className="mt-1 text-sm text-signal">{recordCase.title} · {albums.length} records</p>
                                <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Album rarity odds">
                                    {(["common", "rare", "epic"] as Rarity[]).map((rarity) => (
                                        <RarityBadge key={rarity} rarity={rarity} showOdds />
                                    ))}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => contentsDialog.current?.close()}
                                className={`${outlineButton} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal`}
                            >
                                Close
                            </button>
                        </div>
                        <ul className="grid min-h-0 grid-cols-1 gap-2 overflow-y-auto overscroll-contain p-4 sm:grid-cols-2 sm:p-6 md:grid-cols-3">
                            {albums.map((album) => (
                                <li key={album.title} className="flex min-w-0 items-center gap-2 rounded-md border border-edge/45 bg-panel p-3">
                                    <Cover album={album} className="w-10 text-xl" />
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-semibold leading-tight">{album.artist}</h3>
                                        <p className="mt-1 text-sm leading-tight text-paper">{album.title}</p>
                                        <FeaturedTrack track={album.track} />
                                        <div className="mt-2"><RarityBadge rarity={album.rarity} /></div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </dialog>
                </main>
            </div>
        </div>
    );
}