"use client"

import React from 'react'

interface DraftOrderTimerProps {
    pickDeadline: string | null
    timeOut: () => Promise<void>
    debugTimerOff?: boolean
    draftId?: string
}

interface CountdownValues {
    hours: number;
    minutes: number;
    seconds: number;
}

const DraftOrderTimer: React.FC<DraftOrderTimerProps> = ({ pickDeadline, timeOut, debugTimerOff = false, draftId }) => {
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
    
    const lastProcessedDeadlineRef = React.useRef<string | null>(null)
    const countdownStartedRef = React.useRef<boolean>(false)
    const pickDeadlineRef = React.useRef<string | null>(pickDeadline)
    const timeoutInFlightRef = React.useRef<boolean>(false)
    const broadcastChannelRef = React.useRef<BroadcastChannel | null>(null)

    React.useEffect(() => {
        if (typeof window === 'undefined' || !draftId) return;
        
        const channelName = `draft-timeout-${draftId}`;
        const channel = new BroadcastChannel(channelName);
        broadcastChannelRef.current = channel;
        
        channel.onmessage = (event) => {
            if (event.data.type === 'timeout-started') {
                timeoutInFlightRef.current = true;
            } else if (event.data.type === 'timeout-completed') {
                timeoutInFlightRef.current = false;
            }
        };
        
        return () => {
            channel.close();
            broadcastChannelRef.current = null;
        };
    }, [draftId]);

    React.useLayoutEffect(() => {
        pickDeadlineRef.current = pickDeadline
    }, [pickDeadline])

    React.useEffect(() => {
        if (debugTimerOff) {
            return;
        }

        const deadlineChanged = pickDeadline !== lastProcessedDeadlineRef.current
        
        if (deadlineChanged) {
            lastProcessedDeadlineRef.current = pickDeadline
            const newTimeRemaining = calculateTimeRemaining()
            countdownStartedRef.current = newTimeRemaining > 0
            timeoutInFlightRef.current = false
            
            if (newTimeRemaining > 0) {
                const hours = Math.floor(newTimeRemaining / 3600)
                const minutes = Math.floor((newTimeRemaining % 3600) / 60)
                const seconds = newTimeRemaining % 60
                setCountdown({ hours, minutes, seconds })
            } else {
                setCountdown({ hours: 0, minutes: 0, seconds: 0 })
            }
        }
    }, [pickDeadline, calculateTimeRemaining, debugTimerOff])

    React.useEffect(() => {
        if (debugTimerOff || !pickDeadline) {
            return;
        }

        const interval = setInterval(() => {
            if (timeoutInFlightRef.current) return;
            
            const currentDeadline = pickDeadlineRef.current
            if (currentDeadline !== lastProcessedDeadlineRef.current) return;
            
            const timeRemaining = currentDeadline 
                ? Math.max(0, Math.floor((new Date(currentDeadline).getTime() - Date.now()) / 1000))
                : 0
            
            if (timeRemaining <= 0) {
                if (countdownStartedRef.current && 
                    currentDeadline === lastProcessedDeadlineRef.current &&
                    !timeoutInFlightRef.current) {
                    
                    const expiredDeadline = currentDeadline
                    lastProcessedDeadlineRef.current = null
                    countdownStartedRef.current = false
                    timeoutInFlightRef.current = true
                    
                    broadcastChannelRef.current?.postMessage({ type: 'timeout-started' })
                    
                    timeOut()
                        .then(() => {
                            timeoutInFlightRef.current = false
                            broadcastChannelRef.current?.postMessage({ type: 'timeout-completed' })
                        })
                        .catch((error: any) => {
                            console.error("[DraftOrderTimer] timeOut() error:", error)
                            lastProcessedDeadlineRef.current = expiredDeadline
                            countdownStartedRef.current = true
                            timeoutInFlightRef.current = false
                            broadcastChannelRef.current?.postMessage({ type: 'timeout-completed' })
                        })
                }
                setCountdown({ hours: 0, minutes: 0, seconds: 0 })
            } else {
                const hours = Math.floor(timeRemaining / 3600)
                const minutes = Math.floor((timeRemaining % 3600) / 60)
                const seconds = timeRemaining % 60
                setCountdown({ hours, minutes, seconds })
            }
        }, 1000)

        return () => clearInterval(interval)
    }, [pickDeadline, timeOut, debugTimerOff])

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
