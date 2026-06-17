import { create } from "zustand";

export type ModalType = "error" | "success" | "info" | "warning";

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  showModal: (params: Omit<ModalState, "isOpen" | "showModal" | "closeModal" | "showError" | "showSuccess">) => void;
  showError: (title: string, description: string, options?: { actionLabel?: string; onAction?: () => void }) => void;
  showSuccess: (title: string, description: string, options?: { actionLabel?: string; onAction?: () => void }) => void;
  closeModal: () => void;
}

export const useModal = create<ModalState>((set) => ({
  isOpen: false,
  type: "info",
  title: "",
  description: "",
  actionLabel: undefined,
  onAction: undefined,

  showModal: (params) => set({ isOpen: true, ...params }),
  
  showError: (title, description, options) => set({
    isOpen: true,
    type: "error",
    title,
    description,
    actionLabel: options?.actionLabel,
    onAction: options?.onAction
  }),

  showSuccess: (title, description, options) => set({
    isOpen: true,
    type: "success",
    title,
    description,
    actionLabel: options?.actionLabel,
    onAction: options?.onAction
  }),

  closeModal: () => set({ isOpen: false }),
}));
