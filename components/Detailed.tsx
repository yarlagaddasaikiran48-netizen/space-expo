import React, { useEffect } from 'react'
import Spacemap from '../components/Spacemap'
import API from '../api/api'

type DetailedProps = {
    asteroidId?: number
    clientHeight?: number
}

export const Detailed: React.FC<DetailedProps> = ({ asteroidId, clientHeight = 200 }) => {
    const [getAsteroidData, { data: asteroidData, isLoading: asteroidLoading }] = API.useGetAsteroidDataMutation()

    useEffect(() => {
        if (asteroidId) {
            void getAsteroidData(asteroidId)
        }
    }, [asteroidId])

    return (
        <div style={{ height: `${clientHeight - 200}px` }}>
            {asteroidLoading || !asteroidData?.orbital_data ? (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>
            ) : (
                <Spacemap
                    asteroidName={asteroidData?.name}
                    orbitalData={asteroidData?.orbital_data}
                />
            )}
        </div>
    )
}

export default Detailed
