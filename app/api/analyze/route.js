import { NextResponse } from 'next/server'
import { extractText } from 'unpdf'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(request) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await request.formData()
        const resumeFile = formData.get('resume')
        const jobDescription = formData.get('jobDescription')

        const arrayBuffer = await resumeFile.arrayBuffer()
        const buffer = new Uint8Array(arrayBuffer)
        const { text } = await extractText(buffer, { mergePages: true })
        const resumeText = text

        if (!resumeText || resumeText.trim().length < 50) {
            return NextResponse.json({
                error: 'Could not extract text from this PDF. Please upload a text-based PDF, not a scanned image or image-based PDF.'
            }, { status: 400 })
        }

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

        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a JSON API. You must respond with valid JSON only. No explanations, no text before or after, no markdown. Only raw JSON.'
                    },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.3,
                response_format: { type: 'json_object' }
            })
        })

        const groqData = await groqRes.json()
        const rawText = groqData.choices[0].message.content
        console.log('GROQ RAW:', rawText)

        const jsonMatch = rawText.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error('No JSON found in response')
        const result = JSON.parse(jsonMatch[0])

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