import React from 'react'

export const Header: React.FC = () => (
    <header style={{ padding: '16px', textAlign: 'center', background: '#111', color: '#fff' }}>
        <h1 style={{ fontSize: '2em', fontWeight: 'bold' }}>Space Expo</h1>
        <div style={{ marginTop: '8px', color: '#aaa' }}>AI-powered asteroid and debris detection</div>
    </header>
)

export default Header
