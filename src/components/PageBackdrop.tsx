export interface PageBackdropProps {
    open: boolean;
}

/** Darkens and frosts the background while any PageOverlay is open, render it once next to the pages */
export function PageBackdrop({ open }: PageBackdropProps) {
    // visibility flips at the end of the fade, so once closed the layers leave the compositor
    const fade = `transition-[opacity,visibility] duration-300 ease-out ${open ? "opacity-100 visible" : "opacity-0 invisible"}`;
    return (
        <>
            <div className={`absolute inset-0 left-16 z-15 bg-black/50 pointer-events-none ${fade}`} aria-hidden />
            <div className={`absolute inset-0 z-20 pointer-events-none ${fade}`} aria-hidden>
                <div className="absolute inset-0 bg-linear-to-br from-white/8 via-white/3 to-white/6" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.25)_70%,rgba(0,0,0,0.4)_100%)]" />
                <div className="absolute inset-0 frost-grid opacity-[0.06]" />
            </div>
        </>
    );
}
