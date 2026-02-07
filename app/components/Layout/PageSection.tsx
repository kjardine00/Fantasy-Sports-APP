import React from "react";

interface PageSectionProps {
  /**
   * Section title
   */
  title: string;
  /**
   * Section content
   */
  children: React.ReactNode;
  /**
   * Whether to show a border-top separator (useful for sections after the first one)
   */
  showBorderTop?: boolean;
  /**
   * Optional action button/content to display in the header
   */
  headerAction?: React.ReactNode;
  /**
   * Use tighter padding and smaller typography
   */
  compact?: boolean;
  /**
   * Omit horizontal margin (e.g. when inside a grid)
   */
  noMarginX?: boolean;
}

/**
 * PageSection - Reusable section container for organized content
 * Features: title with gradient accent bar, styled content wrapper
 */
const PageSection: React.FC<PageSectionProps> = ({
  title,
  children,
  showBorderTop = false,
  headerAction,
  compact = false,
  noMarginX = false,
}) => {
  return (
    <div
      className={`${noMarginX ? "mx-0" : "mx-6"} px-4 ${compact ? "py-4" : "py-8"} ${showBorderTop ? "border-t border-base-300" : ""}`}
    >
      <div className={`flex items-center ${headerAction ? "justify-between" : ""} gap-3 ${compact ? "mb-3" : "mb-6"}`}>
        <div className="flex items-center gap-3">
          <div className={`w-1 bg-linear-to-br from-primary to-primary rounded-full ${compact ? "h-5" : "h-8"}`}></div>
          <h2 className={`font-bold text-base-content ${compact ? "text-lg" : "text-2xl"}`}>{title}</h2>
        </div>
        {headerAction}
      </div>
      <div className={`bg-base-200/50 rounded-xl shadow-inner ${compact ? "p-3" : "p-4"}`}>
        {children}
      </div>
    </div>
  );
};

export default PageSection;

