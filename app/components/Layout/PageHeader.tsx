import React from "react";
import Link from "next/link";
import { ArrowLeft } from 'lucide-react';

interface BreadcrumbLink {
  label: string;
  href: string;
}

interface PageHeaderProps {
  /**
   * Main title of the page
   */
  title: string;
  /**
   * Optional breadcrumb link to navigate back
   */
  breadcrumb?: BreadcrumbLink;
  /**
   * Optional action buttons/elements to display in the header
   */
  actions?: React.ReactNode;
}

/**
 * PageHeader - Styled header section for single-pane pages
 * Features: gradient background, styled title, breadcrumb navigation, action button area
 */
const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  breadcrumb,
  actions,
}) => {
  return (
    <div className="bg-linear-to-r from-primary/10 to-secondary/10 border-b border-base-300">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mx-6 px-4 py-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent pb-1">
            {title}
          </h1>
          {breadcrumb && (
            <Link
              href={breadcrumb.href}
              className="text-sm font-semibold text-base-content/60 hover:text-primary transition-all duration-200 flex items-center gap-2 w-fit"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {breadcrumb.label}
            </Link>
          )}
        </div>

        {actions && <div className="flex gap-2">{actions}</div>}
      </div>
    </div>
  );
};

export default PageHeader;

