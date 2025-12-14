"use client";

import React from 'react';

const Instructions = () => {
  return (
    <div className="text-sm text-base-content/60 mb-4 p-3 bg-base-300 rounded-lg">
      <p className="font-semibold mb-1">How to use:</p>
      <ul className="list-disc list-inside space-y-1">
        <li>Drag players between Bench, Batting, and Pitching zones</li>
        <li>Drop on empty slots to move, or occupied slots to swap</li>
        <li>Use keyboard arrow keys when focused on a player</li>
      </ul>
    </div>
  );
};

export default Instructions;
