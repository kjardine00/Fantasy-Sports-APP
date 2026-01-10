import React from "react";
import MyLeagues from "./MyLeagues";

const MyLeaguesDropdown = async ({ userId }: { userId: string }) => {
  return (
    <div className="dropdown dropdown-end">
      <div
        tabIndex={0}
        role="button"
        className="whitespace-nowrap font-medium px-3 py-2 cursor-pointer"
      >
        My Leagues
      </div>
      <ul
        tabIndex={0}
        className="menu menu-md dropdown-content bg-base-200 rounded-box z-[1] w-52 p-2 shadow mt-1"
      >
        {userId && <MyLeagues userId={userId} />}
      </ul>
    </div>
  );
};

export default MyLeaguesDropdown;
