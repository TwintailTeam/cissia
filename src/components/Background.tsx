import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { PauseIcon, PlayIcon, SpinnerIcon } from "../icons";
import type { Tone } from "../types";
import { DIALOG_ICON } from "../tones";

export interface BackgroundProps {
    /** Animated background, played only when this engine can decode it */
    live?: string;
    /** Static background, used when there is no playable live one */
    still?: string;
    tone?: Tone;
    /** Zooms the background in, pauses a live one and hides the pause button while a page covers it */
    pageOpen?: boolean;
    playLabel?: string;
    pauseLabel?: string;
}

type Layer = { id: number; src: string; ready: boolean };

const CAN_PLAY_H264 = typeof document !== "undefined" && document.createElement("video").canPlayType('video/mp4; codecs="avc1.640028"') !== "";

const isMp4 = (src: string) => src.startsWith("data:video/mp4") || src.split(/[?#]/)[0]!.toLowerCase().endsWith(".mp4");
const isVideo = (src: string) => src.startsWith("data:video/") || /\.(webm|mp4)$/i.test(src.split(/[?#]/)[0]!);

/** Full window background with a crossfade between sources and a spinner while loading, the pause button shows while a `group/main` ancestor is hovered */
export function Background({ live, still, tone = "accent", pageOpen = false, playLabel = "Play", pauseLabel = "Pause" }: BackgroundProps) {
    const [failed, setFailed] = useState<string[]>([]);
    const [pausedSrc, setPausedSrc] = useState("");
    const [layers, setLayers] = useState<Layer[]>([]);
    const nextId = useRef(0);
    const video = useRef<HTMLVideoElement>(null);

    // H.264 mp4 only plays when the Qt WebEngine build has proprietary codecs, skip it so it is never downloaded
    const src = [live, still].find((source): source is string => !!source && !failed.includes(source) && (CAN_PLAY_H264 || !isMp4(source))) ?? "";
    const top = layers[layers.length - 1];

    // Keep the last shown background under the new one until it has loaded
    if ((top?.src ?? "") !== src) setLayers(src ? [...layers.filter((layer) => layer.ready).slice(-1), { id: nextId.current++, src, ready: false }] : []);

    const ready = (id: number) => {
        setLayers((current) => current.map((layer) => (layer.id === id ? { ...layer, ready: true } : layer)));
        // A cached image can load before its first paint and skip the transition, so drop the older layers on a timer
        setTimeout(() => setLayers((current) => (current.some((layer) => layer.id === id) ? current.slice(current.findIndex((layer) => layer.id === id)) : current)), 350);
    };
    // Nothing to see behind an open page, so stop decoding until it closes unless the user paused it
    useEffect(() => {
        if (pageOpen) video.current?.pause();
        else if (pausedSrc !== src) video.current?.play().catch(() => {});
    }, [pageOpen, src, pausedSrc]);

    const togglePause = () => {
        if (video.current?.paused) video.current.play().catch(() => {});
        else video.current?.pause();
        setPausedSrc(pausedSrc === src ? "" : src);
    };

    return (
        <>
            <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
                <div className={`absolute inset-0 transition-transform duration-300 ease-out ${pageOpen ? "scale-[1.03]" : ""}`}>
                    {top && !layers.some((layer) => layer.ready) && <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(90,70,140,0.35),rgba(20,15,30,0.9)_60%),radial-gradient(circle_at_80%_80%,rgba(60,100,160,0.25),rgba(10,10,20,0.95)_55%)]" />}
                    {layers.map((layer) => {
                        const className = `absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-out ${layer.ready ? "opacity-100" : "opacity-0"}`;
                        const onError = () => setFailed((current) => [...current, layer.src]);
                        return isVideo(layer.src) ? (
                            <video key={layer.id} ref={layer === top ? video : undefined} src={layer.src} autoPlay={!pageOpen && pausedSrc !== layer.src} muted loop playsInline className={className} onCanPlay={() => ready(layer.id)} onError={onError} />
                        ) : (
                            <img key={layer.id} src={layer.src} alt="" decoding="async" className={className} onLoad={() => ready(layer.id)} onError={onError} />
                        );
                    })}
                </div>
                {top && !top.ready && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <SpinnerIcon className={`w-10 h-10 animate-spin ${DIALOG_ICON[tone]}`} />
                    </div>
                )}
            </div>

            {!pageOpen && isVideo(src) && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 opacity-0 translate-y-2 group-hover/main:opacity-100 group-hover/main:translate-y-0 transition-[opacity,translate] duration-300 ease-out">
                    <Button variant="round" size="md" onClick={togglePause} title={pausedSrc === src ? playLabel : pauseLabel}>
                        {pausedSrc === src ? <PlayIcon className="w-4 h-4 text-white/90 group-hover:text-white transition-colors ml-0.5" /> : <PauseIcon className="w-4 h-4 text-white/90 group-hover:text-white transition-colors" />}
                    </Button>
                </div>
            )}
        </>
    );
}
