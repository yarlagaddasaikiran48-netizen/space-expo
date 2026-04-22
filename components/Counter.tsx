import React from 'react'

type CounterProps = {
    total?: number
    dangerous?: number
}

export const Counter: React.FC<CounterProps> = ({ total, dangerous }) => (
    <div style={{ display: 'flex', gap: '24px', margin: '16px 0', fontWeight: 'bold' }}>
        {!!total && (
            <div style={{ color: '#47da84' }}>
                {total} Asteroids Found
            </div>
        )}
        {!!dangerous && (
            <div style={{ color: '#fb5252' }}>
                {dangerous} Potentially Hazardous
            </div>
        )}
    </div>
)

export default Counter
