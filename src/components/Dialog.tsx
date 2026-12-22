import type { ComponentType } from "react";
import { AlertCircleIcon, CloseIcon, HelpIcon, InfoIcon, WarningIcon } from "../icons";
import { Button } from "./Button";
import type { Tone } from "../types";
import { DIALOG_ICON, DIALOG_TITLE } from "../tones";

export type DialogType = "error" | "warning" | "info" | "confirm";

export interface DialogButton {
    label: string;
    variant?: "primary" | "secondary" | "danger";
    onClick?: () => void;
    preventClose?: boolean;
}

export interface DialogProps {
    type: DialogType;
    tone?: Tone;
    title: string;
    message: string;
    buttons: DialogButton[];
    isClosing?: boolean;
    onButtonClick: (index: number) => void;
    onClose: () => void;
}

const iconMap: Record<DialogType, ComponentType<{ className?: string }>> = {
    error: AlertCircleIcon,
    warning: WarningIcon,
    info: InfoIcon,
    confirm: HelpIcon,
};

const typeTone: Record<DialogType, Tone> = {
    error: "danger",
    warning: "warning",
    info: "info",
    confirm: "accent",
};

export function Dialog({ type, tone = typeTone[type], title, message, buttons, isClosing = false, onButtonClick, onClose }: DialogProps) {
    const Icon = iconMap[type];
    const buttonTone: Record<NonNullable<DialogButton["variant"]>, Tone> = { primary: tone, danger: "danger", secondary: "normal" };

    return (
        <div className={`rounded-2xl w-[90vw] max-w-lg bg-[#0c0c0c] border border-white/10 flex flex-col p-6 overflow-hidden shadow-2xl ${isClosing ? "animate-zoom-out" : "animate-zoom-in"}`}>
            <div className="flex flex-row items-center justify-between mb-4">
                <div className="flex flex-row items-center gap-4">
                    <div className="p-2 rounded-xl bg-white/5"><Icon className={`w-8 h-8 ${DIALOG_ICON[tone]}`} /></div>
                    <h2 className={`text-white font-bold text-xl bg-gradient-to-r ${DIALOG_TITLE[tone]} bg-clip-text text-transparent`}>{title}</h2>
                </div>
                <Button variant="icon" size="md" onClick={onClose}><CloseIcon className="w-5 h-5" /></Button>
            </div>

            <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-4 mb-4">
                <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
            </div>

            <div className="flex justify-end gap-3">
                {buttons.map((button, index) => (
                    <Button key={index} variant="action" tone={buttonTone[button.variant ?? "secondary"]}
                        onClick={() => {
                            if (button.onClick) button.onClick();
                            if (!button.preventClose) onButtonClick(index);
                        }}>
                        {button.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
