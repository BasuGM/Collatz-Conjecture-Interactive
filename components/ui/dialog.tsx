"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  title,
}: {
  className?: string;
  children: ReactNode;
  title: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/75" />
      <DialogPrimitive.Content
        className={cn(
          "fixed top-0 left-0 z-50 flex h-full w-[min(100%,22rem)] flex-col gap-6 border-r border-line bg-[#141414] p-6 shadow-2xl",
          className,
        )}
      >
        <DialogPrimitive.Title className="text-lg font-semibold tracking-[0.16em]">
          {title}
        </DialogPrimitive.Title>
        {children}
        <DialogPrimitive.Close className="absolute top-4 right-4 rounded-md p-2 text-zinc-300 hover:bg-white/10" aria-label="Close menu">
          <X className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
