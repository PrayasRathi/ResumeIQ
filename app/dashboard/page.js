import { UserButton } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import ResumeUploader from './ResumeUploader'

export default async function Dashboard() {
    const { userId } = await auth()
    if (!userId) redirect('/')

    return (
        <div style={{ backgroundColor: '#030712', minHeight: '100vh', color: 'white', fontFamily: 'sans-serif' }}>
            <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderBottom: '1px solid #1f2937' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>ResumeIQ</h1>
                <UserButton />
            </nav>
            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem 2rem' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Analyze Your Resume</h2>
                <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>Upload your resume and paste the job description below</p>
                <ResumeUploader />
            </main>
        </div>
    )
}