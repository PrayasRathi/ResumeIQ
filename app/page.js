import Link from 'next/link'
import { SignInButton, UserButton } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'

export default async function Home() {
  const { userId } = await auth()

  return (
    <div style={{ backgroundColor: '#030712', minHeight: '100vh', color: 'white', fontFamily: 'sans-serif' }}>

      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderBottom: '1px solid #1f2937' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>ResumeIQ</h1>
        <div>
          {userId ? (
            <UserButton />
          ) : (
            <SignInButton mode="modal">
              <button style={{ backgroundColor: '#6366f1', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>
                Get Started
              </button>
            </SignInButton>
          )}
        </div>
      </nav>

      {/* Hero */}
      <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center', padding: '2rem' }}>
        <h2 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1rem', lineHeight: 1.2 }}>
          Land your dream job with <span style={{ color: '#6366f1' }}>AI-powered</span> resume analysis
        </h2>
        <p style={{ color: '#9ca3af', fontSize: '1.25rem', marginBottom: '2rem', maxWidth: '600px' }}>
          Upload your resume, paste a job description, and get instant feedback.
        </p>
        {userId ? (
          <Link href="/dashboard">
            <button style={{ backgroundColor: '#6366f1', color: 'white', padding: '0.85rem 2rem', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold' }}>
              Go to Dashboard →
            </button>
          </Link>
        ) : (
          <SignInButton mode="modal">
            <button style={{ backgroundColor: '#6366f1', color: 'white', padding: '0.85rem 2rem', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold' }}>
              Analyze My Resume →
            </button>
          </SignInButton>
        )}
      </main>

    </div>
  )
}