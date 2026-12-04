"use client";

import { createElement, useEffect, useRef } from "react";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "@/components/ui/FluviToast";

export type ActionFeedbackState = {
  errors?: ReadonlyArray<string | undefined | null>;
  success?: string | null;
};

export type UseActionFeedbackOptions<
  TState extends ActionFeedbackState = ActionFeedbackState,
> = {
  onSuccess?: (state: TState) => void;
  onError?: (errors: string[], state: TState) => void;
  successToast?: boolean;
  errorToast?: boolean;
};

export function useActionFeedback<TState extends ActionFeedbackState>(
  state: TState,
  options?: UseActionFeedbackOptions<TState>
) {
  const lastProcessedStateRef = useRef<TState>(state);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    if (state === lastProcessedStateRef.current) return;
    lastProcessedStateRef.current = state;

    const currentOptions = optionsRef.current;
    const showErrorToast = currentOptions?.errorToast ?? true;
    const showSuccessToast = currentOptions?.successToast ?? true;

    const errors = (state.errors ?? []).filter(
      (error): error is string => typeof error === "string" && error.length > 0
    );

    if (errors.length > 0) {
      if (showErrorToast) {
        errors.forEach((error) => {
          toast.error(createElement(FluviToast, { type: "error", msg: error }));
        });
      }
      currentOptions?.onError?.(errors, state);
    }

    if (state.success) {
      if (showSuccessToast) {
        toast.success(
          createElement(FluviToast, { type: "success", msg: state.success })
        );
      }
      currentOptions?.onSuccess?.(state);
    }
  }, [state]);
}
