import React, { useEffect, useState } from 'react'

type CountdownProps = {
    timestamp?: number
    hazardous?: boolean
}

export const Countdown: React.FC<CountdownProps> = ({ timestamp, hazardous }) => {
    const [timeLeft, setTimeLeft] = useState('')

    useEffect(() => {
        const update = () => {
            if (!timestamp) {
                setTimeLeft('-')
                return
            }
            const now = Date.now()
            const diff = timestamp - now
            const absDiff = Math.abs(diff)
            const sign = diff < 0 ? '+' : '-'
            const hours = Math.floor(absDiff / 3600000)
            const minutes = Math.floor((absDiff % 3600000) / 60000)
            const seconds = Math.floor((absDiff % 60000) / 1000)
            setTimeLeft(`${sign}${hours}h ${minutes}m ${seconds}s`)
        }
        update()
        const interval = setInterval(update, 1000)
        return () => clearInterval(interval)
    }, [timestamp])

    return (
        <div style={{ color: hazardous ? 'red' : 'green', fontWeight: 'bold' }}>
            Countdown: {timeLeft}
        </div>
    )
}

export default Countdown
