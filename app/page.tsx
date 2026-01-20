"use client";

import { useState, useEffect } from "react";
import JoinALeagueCard from "./components/JoinALeagueCard";
import CreateALeagueCard from "./components/CreateALeagueCard";
import WorkInProgressModal from "./components/WorkInProgressModal"; 
import Image from "next/image";

export default function Home() {
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    setShowWarning(true);
  }, []);

  return (
    <>
      <WorkInProgressModal
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
      />
      <div className="hero min-h-screen">
        <div className="hero-content">
          <div className="max-w-4xl">
            <div className="text-center flex flex-col items-center">
              
              {/* <Image src="/assets/league-logo.png" alt="Fantasy Sports" width={1600} height={896} className="w-2xl h-auto mb-6" /> */}
              <h1 className="text-5xl font-bold">Step up to the plate!</h1>
              <p className="py-6">
                Think you've got what it takes to build the ultimate fantasy
                baseball team? Join the league and prove it!
              </p>
            </div>
            <div className="flex flex-row gap-10 justify-center">
              <CreateALeagueCard />
              <JoinALeagueCard />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
