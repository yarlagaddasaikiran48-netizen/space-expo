import React, { useMemo } from 'react'
import { AsteroidListData } from '../api/types'
import { formatDistance } from '../tools/helpers'

type AsteroidProps = {
    data: AsteroidListData
    maxDiameter?: number
    minDiameter?: number
    onClick?: (id?: number) => void
}

export const Asteroid: React.FC<AsteroidProps> = ({ data, maxDiameter, minDiameter, onClick }) => {
    const asteroidEstimatedSize = Math.round(
        ((data.estimated_diameter?.meters?.estimated_diameter_max || 0) +
            (data.estimated_diameter?.meters?.estimated_diameter_min || 0)) /
            2
    )

    const asteroidSpeed = Math.round(data.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0)

    const diameterScaleValue = useMemo(() => {
        if (maxDiameter && minDiameter) {
            const scale = 0.3 + ((asteroidEstimatedSize - minDiameter) / (maxDiameter - minDiameter)) * 0.7
            return Math.max(0.3, Math.min(1, scale))
        }
        return 1
    }, [asteroidEstimatedSize, maxDiameter, minDiameter])

    const approachDate = data.close_approach_data?.[0]?.epoch_date_close_approach
    const asteroidDistance = data.close_approach_data?.[0]?.miss_distance?.kilometers

    return (
        <div style={{ border: data.is_potentially_hazardous_asteroid ? '2px solid red' : '2px solid green', padding: '16px', borderRadius: '12px', marginBottom: '12px' }}>
            <div>
                <h2>{data.name}</h2>
                <div>
                    <strong>Close Approach:</strong> {approachDate ? new Date(approachDate).toLocaleString() : '-'}
                </div>
                <div>
                    <strong>Distance:</strong> {formatDistance(asteroidDistance)} km
                </div>
                <div>
                    <strong>Speed:</strong> {asteroidSpeed} km/sec
                </div>
                <div>
                    <strong>Diameter:</strong> {asteroidEstimatedSize} m
                </div>
                <button onClick={() => onClick?.(data.id)} style={{ marginTop: '8px', padding: '8px 16px', borderRadius: '8px', background: '#222', color: '#fff' }}>Details</button>
            </div>
        </div>
    )
}

export default Asteroid
