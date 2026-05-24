import { NextResponse } from 'next/server'
import { extractText } from 'unpdf'
import { auth } from '@clerk/nextjs/server'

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
        error: 'Could not extract text from this PDF. Please upload a text-based PDF, not a scanned image.'
      }, { status: 400 })
    }

    const prompt = `
You are an expert resume writer and ATS optimization specialist.
Your job is to OPTIMIZE the existing resume for the given job description.

CRITICAL RULES — NEVER BREAK THESE:
- KEEP 100% of all content from the original resume — do not remove ANY section
- KEEP every single job, project, certification, achievement, position of responsibility
- KEEP exact same companies, job titles, dates, school names, degrees, locations
- KEEP the EXACT SAME SECTION ORDER as the original resume
- DO NOT remove any bullet points — keep all of them, just rewrite them stronger
- DO NOT invent new experience or skills
- KEEP all work experience subtitles (e.g. "IIITDM Jabalpur | Open Source Institutional ERP Platform")
- Projects MUST use bullet points arrays, NOT paragraph descriptions
- Skills MUST be returned as a categorized object matching the original categories exactly
- The "Positions of Responsibility" section MUST be included if it exists in the original
- The "Coding Profiles & Achievements" section MUST keep its exact name and all content
- Portfolio/personal website URL must be extracted and preserved if present

WHAT YOU SHOULD DO:
- Add a strong 2-3 sentence Professional Summary at the top using JD keywords
- Rewrite bullet points to be stronger with action verbs and quantified impact
- Add relevant JD keywords naturally into existing bullet points
- Reorder skills within each category to put JD-relevant ones first
- Improve project bullet descriptions to highlight impact

EXISTING RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Respond with ONLY a valid JSON object in this EXACT structure:
{
  "name": "Full Name",
  "email": "email",
  "phone": "phone",
  "linkedin": "linkedin url or empty string",
  "github": "github url or empty string",
  "portfolio": "personal website/portfolio url or empty string",
  "location": "city or empty string",
  "summary": "2-3 sentence powerful summary using JD keywords",
  "skills": {
    "Languages": ["Python", "JavaScript"],
    "Frontend": ["React.js", "Next.js"],
    "Backend & Databases": ["Node.js", "PostgreSQL"],
    "AI / ML & LLMs": ["LLM Workflows", "Groq API"],
    "Agentic & Frameworks": ["LangChain", "MCP"],
    "Tools & DevOps": ["Git", "Docker"]
  },
  "education": [
    {
      "degree": "exact same degree name",
      "school": "exact full institution name",
      "location": "city if mentioned",
      "duration": "exact same dates",
      "gpa": "gpa if mentioned or empty string",
      "relevant_coursework": "relevant courses if mentioned or empty string"
    }
  ],
  "projects": [
    {
      "name": "exact same project name",
      "tech": ["tech1", "tech2"],
      "bullets": [
        "Strong action verb + what you built + impact/metric",
        "Keep ALL original bullets, just rewrite them stronger"
      ]
    }
  ],
  "experience": [
    {
      "title": "exact same job title",
      "company": "exact same company name",
      "subtitle": "any subtitle line like location or team description, or empty string",
      "duration": "exact same dates",
      "bullets": [
        "Strong action verb + what you did + impact/metric"
      ]
    }
  ],
  "coding_profiles": [
    "LeetCode Max Rating: 1511 — 350+ Problems Solved — Rank 1025 in Weekly Contest",
    "Solved 500+ algorithmic problems across LeetCode, Codeforces, and GeeksforGeeks"
  ],
  "positions_of_responsibility": [
    {
      "title": "exact same role title",
      "organization": "exact same organization",
      "duration": "exact same dates",
      "bullets": ["rewritten bullet keeping same facts"]
    }
  ],
  "certifications": ["cert1 if any, otherwise empty array"],
  "achievements": ["achievement1 if any separate from coding_profiles, otherwise empty array"]
}

IMPORTANT: The skills object keys must match the EXACT category names from the original resume.
If the original has different categories, use those exact names.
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
    const resume = JSON.parse(jsonMatch[0])

    return NextResponse.json(resume)

  } catch (error) {
    console.error('ERROR:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}