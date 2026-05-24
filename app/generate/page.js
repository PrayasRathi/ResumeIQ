import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import ResumeGenerator from './ResumeGenerator'

export default async function GeneratePage() {
    const { userId } = await auth()
    if (!userId) redirect('/')

    return (
        <div style={{ backgroundColor: '#030712', minHeight: '100vh', color: 'white', fontFamily: 'sans-serif' }}>
            <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderBottom: '1px solid #1f2937' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>ResumeIQ</h1>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <a href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none' }}>Analyzer</a>
                    <a href="/generate" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Generator</a>
                    <UserButton />
                </div>
            </nav>
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem 2rem' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>AI Resume Generator</h2>
                <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>Upload your resume and paste a job description — we'll generate a tailored resume for you</p>
                <ResumeGenerator />
            </main>
        </div>
    )
}