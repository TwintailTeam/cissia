import { useEffect, useState, type ChangeEvent, type FocusEvent, type InputHTMLAttributes } from "react";
import { Card } from "./Card";
import { Tooltip } from "./Tooltip";
import type { ControlProps, Tone } from "../types";
import { FOCUS_RING } from "../tones";
import { CloseIcon, SearchIcon } from "../icons";

export type InputVariant = "field" | "search";

/** "field" is a settings card that saves on blur, Enter or Escape, "search" is a bare search bar that reports every keystroke and uses label as its accessible name */
export type InputProps = ControlProps & { tone?: Tone; variant?: InputVariant } & InputHTMLAttributes<HTMLInputElement>;

export function Input({ label, description, helpText, tone = "accent", variant = "field", value, onChange, onBlur, disabled = false, ...props }: InputProps) {
    const [localValue, setLocalValue] = useState(value?.toString() ?? "");

    useEffect(() => {
        setLocalValue(value?.toString() ?? "");
    }, [value]);

    const handleSave = () => {
        if (onChange && localValue !== value?.toString()) {
            const syntheticEvent = { target: { value: localValue } } as ChangeEvent<HTMLInputElement>;
            onChange(syntheticEvent);
        }
        onBlur?.(undefined as unknown as FocusEvent<HTMLInputElement>);
    };

    if (variant === "search") {
        return (
            <div className={`relative ${disabled ? "cursor-not-allowed opacity-70" : ""}`}>
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                <input
                    {...props}
                    type="search"
                    aria-label={label}
                    disabled={disabled}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={`w-full rounded-xl bg-zinc-900/60 border border-white/10 pl-11 pr-11 py-3 text-sm text-white placeholder:text-zinc-500 outline-none ${FOCUS_RING[tone]} transition-all [&::-webkit-search-cancel-button]:appearance-none ${disabled ? "cursor-not-allowed" : ""}`}
                />
                {!!value && !disabled && (
                    <button type="button" title="Clear" onClick={() => onChange?.({ target: { value: "" } } as ChangeEvent<HTMLInputElement>)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-500 hover:text-white hover:bg-white/10 transition-colors">
                        <CloseIcon className="w-4 h-4" />
                    </button>
                )}
            </div>
        );
    }

    return (
        <Card className={disabled ? "cursor-not-allowed opacity-70" : ""}>
            <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <label className={`text-base font-medium ${disabled ? "text-zinc-200" : "text-white"}`}>{label}</label>
                        {helpText && <Tooltip variant="rich" tone={tone} text={helpText} />}
                    </div>
                    {description && <span className="text-sm text-zinc-400">{description}</span>}
                </div>
                <input
                    {...props}
                    disabled={disabled}
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === "Escape") {
                            handleSave();
                            (e.target as HTMLInputElement).blur();
                        }
                    }}
                    className={`w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none ${FOCUS_RING[tone]} transition-all font-mono text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none leading-[1.5] [-webkit-line-box-contain:glyphs] ${disabled ? "cursor-not-allowed" : ""}`}
                />
            </div>
        </Card>
    );
}
