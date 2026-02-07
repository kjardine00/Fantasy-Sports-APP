import React from "react";
import { readFile } from "fs/promises";
import path from "path";
import {
  PageContainer,
  PageHeader,
  PageSection,
} from "@/app/components/Layout";
import { getScoringRulesAsPairs } from "@/lib/constants/scoring-rules";
import { LeagueService } from "@/lib/services/league/leagues_service";

const RULES_PATH = path.join(process.cwd(), "app", "rules", "RULES.md");

const SECTION_TITLES = [
  "Getting Started",
  "How Scoring Works",
  "Weekly Matchups",
  "Managing Your Team",
  "Important!",
  "Fair Play",
] as const;

function parseRulesMd(text: string): { pageTitle: string; sections: { title: string; content: string }[] } {
  const sections: { title: string; content: string }[] = [];
  const firstTitle = SECTION_TITLES[0];
  const pageTitleMatch = text.slice(0, text.indexOf(firstTitle)).trim();
  const pageTitle = pageTitleMatch.split("\n")[0]?.trim() ?? "Rules";

  for (let i = 0; i < SECTION_TITLES.length; i++) {
    const title = SECTION_TITLES[i];
    const nextTitle = SECTION_TITLES[i + 1];
    const titleIndex = text.indexOf(title);
    if (titleIndex === -1) continue;
    const contentStart = titleIndex + title.length;
    const contentEnd = nextTitle ? text.indexOf(nextTitle, contentStart) : text.length;
    const content = text.slice(contentStart, contentEnd).replace(/^\s+/, "").trim();
    sections.push({ title, content });
  }

  return { pageTitle, sections };
}

interface RulesPageProps {
  searchParams: Promise<{ from?: string }>;
}

const RulesPage = async ({ searchParams }: RulesPageProps) => {
  const raw = await readFile(RULES_PATH, "utf-8");
  const { pageTitle, sections } = parseRulesMd(raw);
  const { from: fromLeague } = await searchParams;

  let breadcrumb: { label: string; href: string };
  if (fromLeague) {
    const leagueResult = await LeagueService.getLeagueByShortCode(fromLeague);
    const leagueName = leagueResult.data?.name ?? "League";
    breadcrumb = { label: `${leagueName} page`, href: `/league/${fromLeague}` };
  } else {
    breadcrumb = { label: "Home", href: "/" };
  }

  return (
    <PageContainer>
      <PageHeader
        title={pageTitle}
        breadcrumb={breadcrumb}
      />
      {sections.map((section, index) => (
        <PageSection
          key={section.title}
          title={section.title}
          showBorderTop={index > 0}
          compact
        >
            <div className="space-y-2 text-sm text-base-content/90 leading-relaxed">
            {section.title === "How Scoring Works" ? (
              <>
                {section.content.split(/\n\n+/).map((paragraph, i) => {
                  const trimmed = paragraph.trim();
                  if (trimmed === "Points per stat") {
                    return (
                      <h3 key={i} className="text-sm font-semibold text-base-content mt-3 mb-1">
                        {trimmed}
                      </h3>
                    );
                  }
                  return <p key={i}>{trimmed}</p>;
                })}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-0 mt-2 text-sm">
                  {getScoringRulesAsPairs().map(([stat, points], index) => {
                    const cols = 4;
                    const rowIndex = Math.floor(index / cols);
                    const isEvenRow = rowIndex % 2 === 0;
                    return (
                    <div
                      key={stat}
                      className={`flex justify-between gap-2 py-1.5 px-2 rounded -mx-0.5 ${
                        isEvenRow ? "bg-base-200/70" : "bg-base-300/40"
                      }`}
                    >
                      <span className="text-base-content/90">{stat}</span>
                      <span className="font-mono text-base-content shrink-0">
                        {points >= 0 ? `+${points}` : points}
                      </span>
                    </div>
                    );
                  })}
                </div>
              </>
            ) : (
              section.content.split(/\n\n+/).map((paragraph, i) => (
                <p key={i}>{paragraph.trim()}</p>
              ))
            )}
            </div>
          </PageSection>
        ))}
    </PageContainer>
  );
};

export default RulesPage;
