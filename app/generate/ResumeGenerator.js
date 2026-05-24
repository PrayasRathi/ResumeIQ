'use client'

import { useState, useRef } from 'react'

// Section header style used in preview
const sectionHeader = {
    fontSize: '11px',
    fontWeight: 'bold',
    letterSpacing: '1.5px',
    borderBottom: '1.5px solid #111',
    paddingBottom: '3px',
    marginBottom: '8px',
    marginTop: '14px',
    textTransform: 'uppercase',
}

export default function ResumeGenerator() {
    const [file, setFile] = useState(null)
    const [jobDesc, setJobDesc] = useState('')
    const [loading, setLoading] = useState(false)
    const [resume, setResume] = useState(null)
    const [error, setError] = useState(null)
    const resumeRef = useRef(null)

    function handleFileChange(e) {
        const selected = e.target.files[0]
        if (selected && selected.type === 'application/pdf') {
            setFile(selected)
        } else {
            alert('Please upload a PDF file')
        }
    }

    async function handleGenerate() {
        if (!file || !jobDesc) return
        setLoading(true)
        setResume(null)
        setError(null)

        const formData = new FormData()
        formData.append('resume', file)
        formData.append('jobDescription', jobDesc)

        try {
            const res = await fetch('/api/generate-resume', {
                method: 'POST',
                body: formData,
            })
            const data = await res.json()
            if (data.error) throw new Error(data.error)
            setResume(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    // ── PDF Download (text-based via @react-pdf/renderer) ──────────────────────
    async function downloadPDF() {
        const { pdf, Document, Page, Text, View, StyleSheet } = await import('@react-pdf/renderer')
        const { saveAs } = await import('file-saver')

        const s = StyleSheet.create({
            page: { padding: '36px 44px', fontFamily: 'Helvetica', fontSize: 9.5, color: '#111', lineHeight: 1.45 },
            name: { fontSize: 19, fontWeight: 'bold', textAlign: 'center', marginBottom: 3 },
            contact: { fontSize: 8.5, textAlign: 'center', color: '#555', marginBottom: 12 },
            sectionTitle: { fontSize: 9, fontWeight: 'bold', borderBottomWidth: 1, borderBottomColor: '#111', paddingBottom: 2, marginBottom: 5, marginTop: 10, textTransform: 'uppercase', letterSpacing: 1.2 },
            text: { fontSize: 9.5, marginBottom: 2, color: '#333' },
            bullet: { fontSize: 9.5, marginBottom: 2, marginLeft: 10, color: '#333' },
            row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
            bold: { fontWeight: 'bold' },
            small: { fontSize: 8.5, color: '#666' },
            subtitle: { fontSize: 8.5, color: '#555', marginBottom: 2 },
            skillRow: { flexDirection: 'row', marginBottom: 2 },
            skillLabel: { fontSize: 9.5, fontWeight: 'bold', color: '#333', marginRight: 4, minWidth: 80 },
            skillVal: { fontSize: 9.5, color: '#333', flex: 1 },
        })

        const contactParts = [
            resume.email,
            resume.phone,
            resume.linkedin,
            resume.github,
            resume.portfolio,
        ].filter(Boolean).filter(x => x !== '')

        const skillEntries = resume.skills && typeof resume.skills === 'object' && !Array.isArray(resume.skills)
            ? Object.entries(resume.skills)
            : []

        const ResumePDF = () => (
            <Document>
                <Page size="A4" style={s.page}>

                    {/* Header */}
                    <Text style={s.name}>{resume.name}</Text>
                    <Text style={s.contact}>{contactParts.join('  |  ')}</Text>

                    {/* Professional Summary */}
                    {resume.summary && (
                        <View>
                            <Text style={s.sectionTitle}>Professional Summary</Text>
                            <Text style={s.text}>{resume.summary}</Text>
                        </View>
                    )}

                    {/* Education */}
                    {resume.education?.length > 0 && (
                        <View>
                            <Text style={s.sectionTitle}>Education</Text>
                            {resume.education.map((edu, i) => (
                                <View key={i} style={{ marginBottom: 5 }}>
                                    <View style={s.row}>
                                        <Text style={s.bold}>{edu.degree}</Text>
                                        <Text style={s.small}>{edu.duration}</Text>
                                    </View>
                                    <Text style={s.text}>{edu.school}{edu.location && edu.location !== '' ? `, ${edu.location}` : ''}</Text>
                                    {edu.gpa && edu.gpa !== '' && <Text style={s.subtitle}>GPA: {edu.gpa}</Text>}
                                    {edu.relevant_coursework && edu.relevant_coursework !== '' && <Text style={s.subtitle}>Coursework: {edu.relevant_coursework}</Text>}
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Technical Skills — categorized */}
                    {skillEntries.length > 0 && (
                        <View>
                            <Text style={s.sectionTitle}>Technical Skills</Text>
                            {skillEntries.map(([cat, items], i) => (
                                <View key={i} style={s.skillRow}>
                                    <Text style={s.skillLabel}>{cat} :</Text>
                                    <Text style={s.skillVal}>{Array.isArray(items) ? items.join(', ') : items}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Projects */}
                    {resume.projects?.length > 0 && (
                        <View>
                            <Text style={s.sectionTitle}>Projects</Text>
                            {resume.projects.map((proj, i) => (
                                <View key={i} style={{ marginBottom: 6 }}>
                                    <Text style={s.bold}>
                                        {proj.name}{proj.tech?.length > 0 ? `  |  ${proj.tech.join(', ')}` : ''}
                                    </Text>
                                    {proj.bullets?.map((b, j) => (
                                        <Text key={j} style={s.bullet}>• {b}</Text>
                                    ))}
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Work Experience */}
                    {resume.experience?.length > 0 && (
                        <View>
                            <Text style={s.sectionTitle}>Work Experience</Text>
                            {resume.experience.map((exp, i) => (
                                <View key={i} style={{ marginBottom: 7 }}>
                                    <View style={s.row}>
                                        <Text style={s.bold}>{exp.title} — {exp.company}</Text>
                                        <Text style={s.small}>{exp.duration}</Text>
                                    </View>
                                    {exp.subtitle && exp.subtitle !== '' && (
                                        <Text style={s.subtitle}>{exp.subtitle}</Text>
                                    )}
                                    {exp.bullets?.map((b, j) => (
                                        <Text key={j} style={s.bullet}>• {b}</Text>
                                    ))}
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Coding Profiles & Achievements */}
                    {resume.coding_profiles?.length > 0 && (
                        <View>
                            <Text style={s.sectionTitle}>Coding Profiles & Achievements</Text>
                            {resume.coding_profiles.map((item, i) => (
                                <Text key={i} style={s.bullet}>• {item}</Text>
                            ))}
                        </View>
                    )}

                    {/* Positions of Responsibility */}
                    {resume.positions_of_responsibility?.length > 0 && (
                        <View>
                            <Text style={s.sectionTitle}>Positions of Responsibility</Text>
                            {resume.positions_of_responsibility.map((pos, i) => (
                                <View key={i} style={{ marginBottom: 5 }}>
                                    <View style={s.row}>
                                        <Text style={s.bold}>{pos.title} — {pos.organization}</Text>
                                        <Text style={s.small}>{pos.duration}</Text>
                                    </View>
                                    {pos.bullets?.map((b, j) => (
                                        <Text key={j} style={s.bullet}>• {b}</Text>
                                    ))}
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Certifications */}
                    {resume.certifications?.length > 0 && resume.certifications[0] !== '' && (
                        <View>
                            <Text style={s.sectionTitle}>Certifications</Text>
                            {resume.certifications.map((cert, i) => (
                                <Text key={i} style={s.bullet}>• {cert}</Text>
                            ))}
                        </View>
                    )}

                </Page>
            </Document>
        )

        const blob = await pdf(<ResumePDF />).toBlob()
        saveAs(blob, `${resume.name}_optimized_resume.pdf`)
    }

    // ── DOCX Download ──────────────────────────────────────────────────────────
    async function downloadDOCX() {
        const { Document, Paragraph, TextRun, Packer, AlignmentType, BorderStyle } = await import('docx')
        const { saveAs } = await import('file-saver')

        const contactParts = [
            resume.email, resume.phone, resume.linkedin, resume.github, resume.portfolio
        ].filter(Boolean).filter(x => x !== '')

        const skillEntries = resume.skills && typeof resume.skills === 'object' && !Array.isArray(resume.skills)
            ? Object.entries(resume.skills)
            : []

        const sectionPara = (title) => new Paragraph({
            children: [new TextRun({ text: title, bold: true, size: 21 })],
            border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: '111111' } },
            spacing: { before: 160, after: 80 }
        })

        const children = [
            // Name
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: resume.name, bold: true, size: 34 })]
            }),
            // Contact
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 180 },
                children: [new TextRun({ text: contactParts.join('  |  '), size: 17, color: '555555' })]
            }),

            // Professional Summary
            ...(resume.summary ? [
                sectionPara('PROFESSIONAL SUMMARY'),
                new Paragraph({ children: [new TextRun({ text: resume.summary, size: 19 })], spacing: { after: 60 } }),
            ] : []),

            // Education
            ...(resume.education?.length > 0 ? [
                sectionPara('EDUCATION'),
                ...resume.education.flatMap(edu => [
                    new Paragraph({
                        children: [
                            new TextRun({ text: edu.degree, bold: true, size: 20 }),
                        ]
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: `${edu.school}${edu.location && edu.location !== '' ? `, ${edu.location}` : ''}`, size: 19 }),
                            new TextRun({ text: `   ${edu.duration}`, size: 18, color: '777777' }),
                        ]
                    }),
                    ...(edu.gpa && edu.gpa !== '' ? [new Paragraph({ children: [new TextRun({ text: `GPA: ${edu.gpa}`, size: 18, color: '555555' })], indent: { left: 300 } })] : []),
                    ...(edu.relevant_coursework && edu.relevant_coursework !== '' ? [new Paragraph({ children: [new TextRun({ text: `Coursework: ${edu.relevant_coursework}`, size: 18, color: '555555' })], indent: { left: 300 } })] : []),
                    new Paragraph({ text: '' }),
                ])
            ] : []),

            // Technical Skills — categorized
            ...(skillEntries.length > 0 ? [
                sectionPara('TECHNICAL SKILLS'),
                ...skillEntries.map(([cat, items]) =>
                    new Paragraph({
                        children: [
                            new TextRun({ text: `${cat} : `, bold: true, size: 19 }),
                            new TextRun({ text: Array.isArray(items) ? items.join(', ') : items, size: 19 }),
                        ],
                        spacing: { after: 40 }
                    })
                ),
            ] : []),

            // Projects
            ...(resume.projects?.length > 0 ? [
                sectionPara('PROJECTS'),
                ...resume.projects.flatMap(proj => [
                    new Paragraph({
                        children: [
                            new TextRun({ text: proj.name, bold: true, size: 20 }),
                            ...(proj.tech?.length > 0 ? [new TextRun({ text: `  |  ${proj.tech.join(', ')}`, size: 18, color: '555555' })] : []),
                        ]
                    }),
                    ...(proj.bullets || []).map(b =>
                        new Paragraph({ children: [new TextRun({ text: `• ${b}`, size: 19 })], indent: { left: 300 }, spacing: { after: 40 } })
                    ),
                    new Paragraph({ text: '' }),
                ])
            ] : []),

            // Work Experience
            ...(resume.experience?.length > 0 ? [
                sectionPara('WORK EXPERIENCE'),
                ...resume.experience.flatMap(exp => [
                    new Paragraph({
                        children: [
                            new TextRun({ text: `${exp.title} — ${exp.company}`, bold: true, size: 20 }),
                            new TextRun({ text: `   ${exp.duration}`, size: 18, color: '777777' }),
                        ]
                    }),
                    ...(exp.subtitle && exp.subtitle !== '' ? [
                        new Paragraph({ children: [new TextRun({ text: exp.subtitle, size: 18, color: '555555' })] })
                    ] : []),
                    ...(exp.bullets || []).map(b =>
                        new Paragraph({ children: [new TextRun({ text: `• ${b}`, size: 19 })], indent: { left: 300 }, spacing: { after: 40 } })
                    ),
                    new Paragraph({ text: '' }),
                ])
            ] : []),

            // Coding Profiles & Achievements
            ...(resume.coding_profiles?.length > 0 ? [
                sectionPara('CODING PROFILES & ACHIEVEMENTS'),
                ...resume.coding_profiles.map(item =>
                    new Paragraph({ children: [new TextRun({ text: `• ${item}`, size: 19 })], indent: { left: 300 }, spacing: { after: 40 } })
                ),
            ] : []),

            // Positions of Responsibility
            ...(resume.positions_of_responsibility?.length > 0 ? [
                sectionPara('POSITIONS OF RESPONSIBILITY'),
                ...resume.positions_of_responsibility.flatMap(pos => [
                    new Paragraph({
                        children: [
                            new TextRun({ text: `${pos.title} — ${pos.organization}`, bold: true, size: 20 }),
                            new TextRun({ text: `   ${pos.duration}`, size: 18, color: '777777' }),
                        ]
                    }),
                    ...(pos.bullets || []).map(b =>
                        new Paragraph({ children: [new TextRun({ text: `• ${b}`, size: 19 })], indent: { left: 300 }, spacing: { after: 40 } })
                    ),
                    new Paragraph({ text: '' }),
                ])
            ] : []),

            // Certifications
            ...(resume.certifications?.length > 0 && resume.certifications[0] !== '' ? [
                sectionPara('CERTIFICATIONS'),
                ...resume.certifications.map(cert =>
                    new Paragraph({ children: [new TextRun({ text: `• ${cert}`, size: 19 })], indent: { left: 300 } })
                ),
            ] : []),
        ]

        const doc = new Document({ sections: [{ children }] })
        const blob = await Packer.toBlob(doc)
        saveAs(blob, `${resume.name}_optimized_resume.docx`)
    }

    // ── Preview helpers ────────────────────────────────────────────────────────
    const skillEntries = resume?.skills && typeof resume.skills === 'object' && !Array.isArray(resume.skills)
        ? Object.entries(resume.skills)
        : []

    const contactParts = resume
        ? [resume.email, resume.phone, resume.linkedin, resume.github, resume.portfolio]
            .filter(Boolean).filter(x => x !== '')
        : []

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div>
            {/* Upload Box */}
            <label style={{ display: 'block', border: '2px dashed #374151', borderRadius: '12px', padding: '2rem', textAlign: 'center', marginBottom: '1.5rem', cursor: 'pointer' }}>
                <input type="file" accept=".pdf" onChange={handleFileChange} style={{ display: 'none' }} />
                {file ? (
                    <p style={{ color: '#6366f1', fontWeight: 'bold' }}>✅ {file.name}</p>
                ) : (
                    <>
                        <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>📄 Click to Upload Resume</p>
                        <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>PDF format only — text-based, not scanned</p>
                    </>
                )}
            </label>

            {/* Job Description */}
            <textarea
                placeholder="Paste the job description here..."
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                style={{ width: '100%', minHeight: '150px', backgroundColor: '#111827', color: 'white', border: '1px solid #374151', borderRadius: '12px', padding: '1rem', fontSize: '1rem', resize: 'vertical', boxSizing: 'border-box' }}
            />

            {/* Generate Button */}
            <button
                onClick={handleGenerate}
                disabled={!file || !jobDesc || loading}
                style={{ marginTop: '1rem', width: '100%', backgroundColor: file && jobDesc ? '#6366f1' : '#374151', color: 'white', padding: '1rem', borderRadius: '10px', border: 'none', cursor: file && jobDesc ? 'pointer' : 'not-allowed', fontSize: '1.1rem', fontWeight: 'bold' }}
            >
                {loading ? '⏳ Optimizing your resume...' : file && jobDesc ? 'Optimize My Resume →' : 'Upload resume & add job description'}
            </button>

            {/* Error */}
            {error && (
                <div style={{ marginTop: '1rem', backgroundColor: '#450a0a', border: '1px solid #ef4444', borderRadius: '10px', padding: '1rem', color: '#fca5a5' }}>
                    ❌ {error}
                </div>
            )}

            {/* Resume Preview + Download */}
            {resume && (
                <div style={{ marginTop: '2rem' }}>

                    {/* Download Buttons */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                        <button onClick={downloadPDF} style={{ flex: 1, backgroundColor: '#dc2626', color: 'white', padding: '0.85rem', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}>
                            ⬇️ Download PDF
                        </button>
                        <button onClick={downloadDOCX} style={{ flex: 1, backgroundColor: '#2563eb', color: 'white', padding: '0.85rem', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}>
                            ⬇️ Download Word (.docx)
                        </button>
                    </div>

                    {/* ── Resume Preview ── */}
                    <div ref={resumeRef} style={{ backgroundColor: 'white', color: '#111', padding: '36px 44px', fontFamily: 'Arial, sans-serif', fontSize: '13px', lineHeight: '1.5', maxWidth: '800px', margin: '0 auto' }}>

                        {/* Header */}
                        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                            <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 5px 0', letterSpacing: '0.5px' }}>{resume.name}</h1>
                            <p style={{ fontSize: '11px', color: '#555', margin: 0 }}>
                                {contactParts.join('  |  ')}
                            </p>
                        </div>

                        {/* Professional Summary */}
                        {resume.summary && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Professional Summary</h2>
                                <p style={{ margin: 0, color: '#333' }}>{resume.summary}</p>
                            </div>
                        )}

                        {/* Education */}
                        {resume.education?.length > 0 && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Education</h2>
                                {resume.education.map((edu, i) => (
                                    <div key={i} style={{ marginBottom: '6px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                            <strong style={{ fontSize: '13px' }}>{edu.degree}</strong>
                                            <span style={{ fontSize: '11px', color: '#666' }}>{edu.duration}</span>
                                        </div>
                                        <p style={{ margin: '1px 0 0 0', color: '#444', fontSize: '12px' }}>
                                            {edu.school}{edu.location && edu.location !== '' ? `, ${edu.location}` : ''}
                                        </p>
                                        {edu.gpa && edu.gpa !== '' && (
                                            <p style={{ margin: '1px 0 0 12px', color: '#555', fontSize: '11px' }}>GPA: {edu.gpa}</p>
                                        )}
                                        {edu.relevant_coursework && edu.relevant_coursework !== '' && (
                                            <p style={{ margin: '1px 0 0 12px', color: '#555', fontSize: '11px' }}>Coursework: {edu.relevant_coursework}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Technical Skills — categorized */}
                        {skillEntries.length > 0 && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Technical Skills</h2>
                                {skillEntries.map(([cat, items], i) => (
                                    <p key={i} style={{ margin: '3px 0', color: '#333' }}>
                                        <strong>{cat} :</strong>{' '}
                                        {Array.isArray(items) ? items.join(', ') : items}
                                    </p>
                                ))}
                            </div>
                        )}

                        {/* Projects */}
                        {resume.projects?.length > 0 && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Projects</h2>
                                {resume.projects.map((proj, i) => (
                                    <div key={i} style={{ marginBottom: '9px' }}>
                                        <p style={{ margin: '0 0 2px 0' }}>
                                            <strong>{proj.name}</strong>
                                            {proj.tech?.length > 0 && (
                                                <span style={{ color: '#555', fontSize: '11px' }}> | {proj.tech.join(', ')}</span>
                                            )}
                                        </p>
                                        {(proj.bullets || []).map((b, j) => (
                                            <p key={j} style={{ margin: '2px 0 0 12px', color: '#333' }}>• {b}</p>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Work Experience */}
                        {resume.experience?.length > 0 && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Work Experience</h2>
                                {resume.experience.map((exp, i) => (
                                    <div key={i} style={{ marginBottom: '9px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                            <strong style={{ fontSize: '13px' }}>{exp.title} — {exp.company}</strong>
                                            <span style={{ fontSize: '11px', color: '#666' }}>{exp.duration}</span>
                                        </div>
                                        {exp.subtitle && exp.subtitle !== '' && (
                                            <p style={{ margin: '1px 0 2px 0', color: '#555', fontSize: '11px' }}>{exp.subtitle}</p>
                                        )}
                                        {(exp.bullets || []).map((b, j) => (
                                            <p key={j} style={{ margin: '2px 0 0 12px', color: '#333' }}>• {b}</p>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Coding Profiles & Achievements */}
                        {resume.coding_profiles?.length > 0 && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Coding Profiles &amp; Achievements</h2>
                                {resume.coding_profiles.map((item, i) => (
                                    <p key={i} style={{ margin: '2px 0 0 12px', color: '#333' }}>• {item}</p>
                                ))}
                            </div>
                        )}

                        {/* Positions of Responsibility */}
                        {resume.positions_of_responsibility?.length > 0 && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Positions of Responsibility</h2>
                                {resume.positions_of_responsibility.map((pos, i) => (
                                    <div key={i} style={{ marginBottom: '7px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                            <strong style={{ fontSize: '13px' }}>{pos.title} — {pos.organization}</strong>
                                            <span style={{ fontSize: '11px', color: '#666' }}>{pos.duration}</span>
                                        </div>
                                        {(pos.bullets || []).map((b, j) => (
                                            <p key={j} style={{ margin: '2px 0 0 12px', color: '#333' }}>• {b}</p>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Certifications */}
                        {resume.certifications?.length > 0 && resume.certifications[0] !== '' && (
                            <div style={{ marginBottom: '12px' }}>
                                <h2 style={sectionHeader}>Certifications</h2>
                                {resume.certifications.map((cert, i) => (
                                    <p key={i} style={{ margin: '2px 0', color: '#333' }}>• {cert}</p>
                                ))}
                            </div>
                        )}

                    </div>
                </div>
            )}
        </div>
    )
}