import React from 'react'

export const Footer: React.FC = () => (
    <footer style={{ padding: '16px', textAlign: 'center', color: '#888' }}>
        Powered by NextJS + TypeScript + Redux.<br />
        Copyright © Space Expo {new Date().getFullYear()}<br />
        <a href="https://github.com/your-org/space-expo" target="_blank" rel="noopener noreferrer">GitHub</a>
    </footer>
)

export default Footer
