import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useInterview } from '../hooks/useinterview'
import '../style/Home.scss'

const JOB_LIMIT = 5000
const RESUME_LIMIT = 5 * 1024 * 1024

const Home = () => {
    const { loading, error, generateReport, reports } = useInterview()
    const [jobDescription, setJobDescription] = useState('')
    const [selfDescription, setSelfDescription] = useState('')
    const [resumeFile, setResumeFile] = useState(null)
    const [resumeError, setResumeError] = useState('')
    const [generationError, setGenerationError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const resumeInput = useRef(null)
    const chooseButton = useRef(null)
    const navigate = useNavigate()

    const selectResume = (files) => {
        if (!files.length || submitting) return

        const file = files[0]
        const isPdf = file.type === 'application/pdf' || (!file.type && /\.pdf$/i.test(file.name))
        if (files.length > 1) {
            setResumeError('Choose one resume at a time.')
        } else if (!isPdf) {
            setResumeError('Choose a PDF file.')
        } else if (file.size > RESUME_LIMIT) {
            setResumeError('Choose a PDF that is 5 MB or smaller.')
        } else {
            setResumeFile(file.type ? file : new File([file], file.name, { type: 'application/pdf' }))
            setResumeError('')
            setGenerationError('')
        }
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (!jobDescription.trim()) {
            setGenerationError('Enter the job description.')
            return
        }
        if (!resumeFile && !selfDescription.trim()) {
            setGenerationError('Choose a PDF resume or describe your experience.')
            return
        }

        setGenerationError('')
        setSubmitting(true)
        try {
            const report = await generateReport({ jobDescription, selfDescription, resumeFile })
            if (!report?._id) throw new Error('The interview plan could not be generated. Try again.')
            navigate('/interview/' + report._id)
        } catch (error) {
            setGenerationError(error.response?.data?.message || error.message || 'Unable to generate your interview plan.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <main className='home-page'>
            <nav className='home-nav' aria-label='Dashboard'>
                <span className='home-brand'>
                    <span className='home-brand__icon' aria-hidden='true'>
                        <svg width='19' height='19' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='7' width='18' height='14' rx='2' /><path d='M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18m-9 0v2' /></svg>
                    </span>
                    Interview Prep
                </span>
                <a className='home-button' href='#saved-plans'>Saved plans <span aria-hidden='true'>↓</span></a>
            </nav>

            <header className='home-intro'>
                <h1>Build your <em>interview plan.</em></h1>
                <p>Get role-specific questions and a prep roadmap based on the job and your experience.</p>
            </header>

            <form className='plan-form' onSubmit={handleSubmit}>
                <fieldset className='plan-form__fields' disabled={submitting}>
                    <section className='plan-panel' aria-labelledby='job-heading'>
                        <div className='plan-panel__heading'>
                            <h2 id='job-heading'><label htmlFor='job-description'>Job description</label></h2>
                            <span className='plan-required'>Required</span>
                        </div>
                        <p>Paste the responsibilities and requirements for the role.</p>
                        <textarea
                            id='job-description' name='jobDescription' value={jobDescription} maxLength={JOB_LIMIT} required
                            aria-describedby='job-count'
                            onChange={event => setJobDescription(event.target.value)}
                            placeholder='Paste the job posting here…'
                        />
                        <small id='job-count' className='job-count'>{jobDescription.length.toLocaleString()} / {JOB_LIMIT.toLocaleString()} characters</small>
                    </section>

                    <section className='plan-panel' aria-labelledby='profile-heading'>
                        <h2 id='profile-heading'>Your profile</h2>
                        <p>Add a resume or tell us about your experience.</p>
                        <input ref={resumeInput} hidden type='file' accept='.pdf,application/pdf' onChange={event => {
                            selectResume(event.target.files)
                            event.target.value = ''
                        }} />
                        <div className={resumeFile ? 'resume-box resume-box--ready' : 'resume-box'}
                            onDragOver={event => event.preventDefault()}
                            onDrop={event => {
                                event.preventDefault()
                                selectResume(event.dataTransfer.files)
                            }}
                        >
                            <span className='resume-box__icon' aria-hidden='true'>
                                {resumeFile ? '✓' : <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round'><path d='M6 3h8l4 4v14H6zM14 3v5h4m-6 9v-5m-2 2 2-2 2 2' /></svg>}
                            </span>
                            <div className='resume-box__details' role='status'>
                                <strong>{resumeFile ? resumeFile.name : 'Drag your resume here'}</strong>
                                <small>{resumeFile ? 'PDF ready · Sent when you generate' : 'PDF only · Up to 5 MB'}</small>
                            </div>
                            <div className='resume-box__actions'>
                                <button ref={chooseButton} className='home-button' type='button' onClick={() => resumeInput.current.click()}>
                                    {resumeFile ? 'Change file' : 'Choose file'}
                                </button>
                                {resumeFile && <button className='home-button home-button--plain' type='button' onClick={() => {
                                    setResumeFile(null)
                                    setResumeError('')
                                    chooseButton.current.focus()
                                }}>Remove</button>}
                            </div>
                        </div>
                        {resumeError && <p className='plan-error' role='alert'>{resumeError}</p>}

                        <label className='profile-label' htmlFor='self-description'>About you</label>
                        <textarea
                            id='self-description' name='selfDescription' value={selfDescription} rows={4}
                            onChange={event => setSelfDescription(event.target.value)}
                            placeholder='Share your skills, years of experience, or a recent project…'
                        />
                    </section>
                </fieldset>

                <div className='plan-form__footer'>
                    {generationError && <p className='plan-error' role='alert'>{generationError}</p>}
                    <button type='submit' className='home-button home-button--primary' disabled={submitting}>
                        <span aria-live='polite'>{submitting ? 'Generating plan…' : 'Generate plan'}</span>
                        <span aria-hidden='true'>→</span>
                    </button>
                </div>
            </form>

            <section className='saved-plans' id='saved-plans' aria-labelledby='saved-heading'>
                <h2 id='saved-heading'>Saved plans</h2>
                {reports.length ? (
                    <ul>
                        {reports.map(report => (
                            <li key={report._id}>
                                <Link className='saved-plan' to={'/interview/' + report._id}>
                                    <h3>{report.title || 'Untitled position'}</h3>
                                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                                    <span className='saved-plan__score'>{report.matchScore}% match <span aria-hidden='true'>↗</span></span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : <p>{error || (loading && !submitting ? 'Loading your plans…' : 'Your generated interview plans will appear here.')}</p>}
            </section>
        </main>
    )
}

export default Home
