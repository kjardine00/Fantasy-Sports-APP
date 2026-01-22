"use client"

import React from 'react'

interface DraftOrderTimerProps {
    pickDeadline: string | null // ISO string timestamp
    timeOut: () => void
    debugTimerOff?: boolean // When true, timer is disabled
}

interface CountdownValues {
    hours: number;
    minutes: number;
    seconds: number;
}

const DraftOrderTimer: React.FC<DraftOrderTimerProps> = ({ pickDeadline, timeOut, debugTimerOff = false }) => {
    // Calculate time remaining from deadline timestamp
    const calculateTimeRemaining = React.useCallback(() => {
        if (!pickDeadline) return 0;
        const now = Date.now();
        const deadline = new Date(pickDeadline).getTime();
        const seconds = Math.floor((deadline - now) / 1000);
        return Math.max(0, seconds);
    }, [pickDeadline]);

    const [countdown, setCountdown] = React.useState<CountdownValues>({
        hours: 0,
        minutes: 0,
        seconds: 0,
    })
    // Track whether we've already called timeout for the current deadline
    const timeoutCalledRef = React.useRef<boolean>(false)
    const lastDeadlineRef = React.useRef<string | null>(pickDeadline)
    // Track if we've started counting down (to prevent triggering timeout on stale deadlines)
    const countdownStartedRef = React.useRef<boolean>(false)
    // Store deadline in ref so interval can access it
    const pickDeadlineRef = React.useRef<string | null>(pickDeadline)

    // Update deadline ref when it changes
    React.useEffect(() => {
        pickDeadlineRef.current = pickDeadline
    }, [pickDeadline])

    React.useEffect(() => {
        // If timer is disabled via debug flag, don't process deadline changes
        if (debugTimerOff) {
            return;
        }

        // Check if deadline actually changed (new pick)
        const deadlineChanged = pickDeadline !== lastDeadlineRef.current
        
        if (deadlineChanged) {
            // New deadline - reset everything
            console.log("[DraftOrderTimer] New deadline detected", {
                oldDeadline: lastDeadlineRef.current,
                newDeadline: pickDeadline,
            })
            timeoutCalledRef.current = false
            const newTimeRemaining = calculateTimeRemaining()
            countdownStartedRef.current = newTimeRemaining > 0
            lastDeadlineRef.current = pickDeadline
            
            // Initialize countdown display
            if (newTimeRemaining > 0) {
                const hours = Math.floor(newTimeRemaining / 3600)
                const minutes = Math.floor((newTimeRemaining % 3600) / 60)
                const seconds = newTimeRemaining % 60
                setCountdown({ hours, minutes, seconds })
            } else {
                setCountdown({ hours: 0, minutes: 0, seconds: 0 })
                // Only trigger timeout if we were actively counting down (not if deadline was already expired on mount)
                if (countdownStartedRef.current && !timeoutCalledRef.current) {
                    timeoutCalledRef.current = true
                    setTimeout(() => {
                        timeOut()
                    }, 0)
                }
            }
        }
    }, [pickDeadline, calculateTimeRemaining, timeOut, debugTimerOff])

    // Countdown interval - recalculate from deadline each second
    React.useEffect(() => {
        // If timer is disabled via debug flag, don't start the interval
        if (debugTimerOff || !pickDeadline) {
            return;
        }

        const interval = setInterval(() => {
            // Recalculate from deadline each second to stay in sync
            const timeRemaining = calculateTimeRemaining()
            
            if (timeRemaining <= 0) {
                // Time expired
                if (countdownStartedRef.current && !timeoutCalledRef.current) {
                    timeoutCalledRef.current = true
                    setTimeout(() => {
                        timeOut()
                    }, 0)
                }
                setCountdown({ hours: 0, minutes: 0, seconds: 0 })
            } else {
                // Update countdown display
                const hours = Math.floor(timeRemaining / 3600)
                const minutes = Math.floor((timeRemaining % 3600) / 60)
                const seconds = timeRemaining % 60
                setCountdown({ hours, minutes, seconds })
            }
        }, 1000)

        return () => clearInterval(interval)
    }, [pickDeadline, calculateTimeRemaining, timeOut, debugTimerOff])

    // If timer is disabled, show empty space
    if (debugTimerOff) {
        return <div></div>;
    }

    return (
        <div className="">
            <span className="countdown font-mono">
                {countdown.hours > 0 && (
                    <>
                        <span className="hours" style={{ "--value": countdown.hours } as React.CSSProperties} aria-live="polite" aria-label={`${countdown.hours} hours`}>
                            {countdown.hours.toString().padStart(2, '0')}
                        </span>:
                    </>
                )}
                <span className="minutes" style={{ "--value": countdown.minutes } as React.CSSProperties} aria-live="polite" aria-label={`${countdown.minutes} minutes`}>
                    {countdown.minutes.toString().padStart(2, '0')}
                </span>:
                <span className="seconds" style={{ "--value": countdown.seconds, "--digits": 2 } as React.CSSProperties} aria-live="polite" aria-label={`${countdown.seconds} seconds`}>
                    {countdown.seconds.toString().padStart(2, '0')}
                </span>
            </span>
        </div>
    )
}

export default DraftOrderTimer
