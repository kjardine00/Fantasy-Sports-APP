"use client";

import React, { useEffect, useState } from "react";
import ButtonDefault from "../Default/ButtonDefault";
import { Info, TriangleAlert, CircleX } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "primary" | "warning" | "error";
  isLoading?: boolean;
  isDismissible?: boolean;
  showIcon?: boolean;
  children?: React.ReactNode; // Optional custom content
}

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  isLoading = false,
  isDismissible = true,
  showIcon = false,
  children,
}: ConfirmationModalProps) => {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDismissible && !isLoading && !isProcessing) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose, isDismissible, isLoading, isProcessing]);

  const handleConfirm = async () => {
    if (isLoading || isProcessing) return;
    
    setIsProcessing(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error("Error in confirmation action:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Get variant-specific button classes
  const getVariantClasses = () => {
    switch (variant) {
      case "warning":
        return "btn-warning";
      case "error":
        return "btn-error";
      default:
        return "btn-primary";
    }
  };

  // Get icon based on variant
  const renderIcon = () => {
    if (!showIcon) return null;

    const iconProps = {
      className: "w-12 h-12",
      fill: "none",
      stroke: "currentColor",
      viewBox: "0 0 24 24",
    };

    switch (variant) {
      case "warning":
        return (
          <TriangleAlert className="w-12 h-12 text-warning" />
        );
      case "error":
        return (
          <CircleX className="w-12 h-12 text-error" />
        );
      default:
        return (
            <Info className="w-12 h-12 text-primary" />
        )
    }
  };

  if (!isOpen) return null;

  const isDisabled = isLoading || isProcessing;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={isDismissible && !isDisabled ? onClose : undefined}
      />
      <div className="relative z-10">
        <div className="card w-96 bg-base-100 shadow-xl">
          <div className="card-body text-center">
            {/* Icon */}
            {showIcon && (
              <div className="flex justify-center mb-4">{renderIcon()}</div>
            )}

            {/* Title */}
            <h2 className="card-title text-2xl mb-2 justify-center">{title}</h2>

            {/* Description */}
            <p className="text-sm opacity-70 mb-4">{description}</p>

            {/* Custom content slot */}
            {children && <div className="mb-4">{children}</div>}

            {/* Action Buttons */}
            <div className="flex justify-center gap-4">
              {cancelText && (
                <ButtonDefault
                  variant="outline"
                  shape="rounded-full"
                  onClick={onClose}
                  disabled={isDisabled}
                  className="flex-1 min-w-24 max-w-64"
                >
                  {cancelText}
                </ButtonDefault>
              )}
              <ButtonDefault
                variant={variant}
                shape="rounded-full"
                onClick={handleConfirm}
                disabled={isDisabled}
                className="flex-1 min-w-24 max-w-64"
              >
                {confirmText}
              </ButtonDefault>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
