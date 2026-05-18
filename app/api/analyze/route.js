import { NextResponse } from 'next/server'
import { extractText } from 'unpdf'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(request) {
    try {
        // Get logged in user
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await request.formData()
        const resumeFile = formData.get('resume')
        const jobDescription = formData.get('jobDescription')

        // Convert PDF to text
        const arrayBuffer = await resumeFile.arrayBuffer()
        const buffer = new Uint8Array(arrayBuffer)
        const { text } = await extractText(buffer, { mergePages: true })
        const resumeText = text

        const prompt = `
You are an expert ATS resume reviewer.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Analyze the resume against the job description and respond with ONLY a valid JSON object like this:
{
  "matchScore": 75,
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "gaps": ["missing skill 1", "missing skill 2"],
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
}
`

        // Groq API call
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7
            })
        })

        const groqData = await groqRes.json()
        const rawText = groqData.choices[0].message.content
        const cleaned = rawText.replace(/```json|```/g, '').trim()
        const result = JSON.parse(cleaned)

        // Save or find user in database
        let user = await db.user.findUnique({
            where: { clerkId: userId }
        })

        if (!user) {
            user = await db.user.create({
                data: {
                    clerkId: userId,
                    email: 'unknown'
                }
            })
        }

        // Save analysis to database
        await db.analysis.create({
            data: {
                userId: user.id,
                resumeText,
                jobDescription,
                matchScore: result.matchScore,
                feedback: result
            }
        })

        return NextResponse.json(result)

    } catch (error) {
        console.error('ERROR:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}