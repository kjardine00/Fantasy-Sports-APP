"use client";

import { useState, useEffect } from "react";
import RecentActivityRow from "./RecentActivityRow";
import { useLeague } from "../[shortCode]/LeagueContext";
import { fetchRecentActivityAction } from "@/lib/server_actions/leagues_actions";
import type { RecentActivityItem } from "@/lib/types";

const PAGE_SIZE = 10;

const RecentActivity = () => {
  const { league } = useLeague();
  const [activity, setActivity] = useState<RecentActivityItem[]>([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!league?.id) return;
    fetchRecentActivityAction(league.id).then(setActivity);
  }, [league?.id]);

  const totalPages = Math.ceil(activity.length / PAGE_SIZE);
  const paginatedActivity = activity.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    if (page > totalPages && totalPages > 0) setPage(1);
  }, [page, totalPages]);

  return (
    <div className="card w-full bg-base-100 shadow-lg">
      <div className="card-body">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-1 h-8 bg-linear-to-b from-primary to-secondary rounded-full"></div>
          <h2 className="card-title text-lg font-semibold">Recent Activity</h2>
        </div>
        <div className="divider my-1"></div>
        <div className="divide-y-0 -mx-2">
          {paginatedActivity.map((item, index) => (
            <RecentActivityRow
              key={`${item.date}-${(page - 1) * PAGE_SIZE + index}`}
              type={item.type}
              details={item.details}
              date={item.date}
              scheduled_start_iso={item.scheduled_start_iso}
            />
          ))}
        </div>
        {totalPages > 1 && (
          <div className="flex justify-center mt-3">
            <div className="join">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <input
                    key={pageNum}
                    className="join-item btn btn-square"
                    type="radio"
                    name="activity-page"
                    aria-label={String(pageNum)}
                    checked={page === pageNum}
                    onChange={() => setPage(pageNum)}
                  />
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
