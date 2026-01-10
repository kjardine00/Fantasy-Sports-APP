"use client";

import { useState, useRef, useEffect } from "react";
import { getDefaultTeamIcon } from "@/lib/constants/assets";

interface TeamIconSelectorProps {
  selectedIcon: string;
  onIconSelect: (iconUrl: string) => void;
}

const TeamIconSelector = ({
  selectedIcon,
  onIconSelect,
}: TeamIconSelectorProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  
  // Generate array of all team icons (1-48)
  const teamIcons = Array.from({ length: 48 }, (_, i) => {
    const index = i + 1;
    return {
      index,
      url: getDefaultTeamIcon(index) || "",
    };
  });

  // Find initial index based on selectedIcon
  useEffect(() => {
    const foundIndex = teamIcons.findIndex(
      (icon) => icon.url === selectedIcon
    );
    if (foundIndex !== -1) {
      setCurrentIndex(foundIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIcon]);

  // Scroll to center the current index in view
  useEffect(() => {
    if (carouselRef.current && itemRefs.current[currentIndex]) {
      const carousel = carouselRef.current;
      const selectedItem = itemRefs.current[currentIndex];
      
      if (selectedItem) {
        // Get positions relative to the scroll container
        const itemLeft = selectedItem.offsetLeft;
        const itemWidth = selectedItem.offsetWidth;
        const carouselWidth = carousel.offsetWidth;
        
        // Calculate the scroll position to center the item
        const scrollPosition = itemLeft - (carouselWidth / 2) + (itemWidth / 2);
        
        carousel.scrollTo({
          left: scrollPosition,
          behavior: "smooth",
        });
      }
    }
  }, [currentIndex]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => {
      const newIndex = prev > 0 ? prev - 1 : teamIcons.length - 1;
      const newIcon = teamIcons[newIndex];
      if (newIcon?.url) {
        onIconSelect(newIcon.url);
      }
      return newIndex;
    });
  };

  const handleNext = () => {
    setCurrentIndex((prev) => {
      const newIndex = prev < teamIcons.length - 1 ? prev + 1 : 0;
      const newIcon = teamIcons[newIndex];
      if (newIcon?.url) {
        onIconSelect(newIcon.url);
      }
      return newIndex;
    });
  };

  const handleIconClick = (iconUrl: string, index: number) => {
    setCurrentIndex(index);
    onIconSelect(iconUrl);
  };

  const selectedIconUrl = teamIcons[currentIndex]?.url || selectedIcon;

  return (
    <div className="space-y-4">
      {/* Large Preview */}
      <div className="flex justify-center">
        <div className="bg-base-200 rounded-lg p-4 border-2 border-primary">
          <img
            src={selectedIconUrl || "/icons/baseball-bat.svg"}
            alt="Selected team icon"
            className="w-32 h-32 object-contain"
            onError={(e) => {
              e.currentTarget.src = "/icons/baseball-bat.svg";
            }}
          />
        </div>
      </div>

      {/* Carousel with Arrows */}
      <div className="flex items-center gap-2">
        {/* Left Arrow */}
        <button
          type="button"
          onClick={handlePrevious}
          className="btn btn-circle btn-sm btn-outline flex-shrink-0"
          aria-label="Previous icon"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        {/* Carousel Container */}
        <div
          ref={carouselRef}
          className="flex gap-2 overflow-x-auto flex-1 [&::-webkit-scrollbar]:hidden"
          style={{ 
            scrollbarWidth: "none", 
            msOverflowStyle: "none"
          }}
        >
          {teamIcons.map((icon, index) => (
            <button
              key={icon.index}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              onClick={() => handleIconClick(icon.url, index)}
              className={`flex-shrink-0 p-2 rounded-lg border-2 transition-all ${
                index === currentIndex
                  ? "border-primary bg-primary/20 scale-110"
                  : "border-base-300 bg-base-100 hover:border-base-content/20"
              }`}
            >
              <img
                src={icon.url || "/icons/baseball-bat.svg"}
                alt={`Team icon ${icon.index}`}
                className="w-12 h-12 object-contain"
                onError={(e) => {
                  e.currentTarget.src = "/icons/baseball-bat.svg";
                }}
              />
            </button>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          type="button"
          onClick={handleNext}
          className="btn btn-circle btn-sm btn-outline flex-shrink-0"
          aria-label="Next icon"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default TeamIconSelector;

