const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport")




/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {

    const { selfDescription = "", jobDescription = "" } = req.body ?? {}

    if (typeof jobDescription !== "string" || !jobDescription.trim()) {
        return res.status(400).json({ message: "A job description is required." })
    }

    if (typeof selfDescription !== "string") {
        return res.status(400).json({ message: "Self description must be text." })
    }

    if (!req.file && !selfDescription.trim()) {
        return res.status(400).json({ message: "Upload a PDF resume or enter a self description." })
    }

    let resume = ""
    if (req.file) {
        if (req.file.mimetype !== "application/pdf") {
            return res.status(415).json({ message: "Only PDF resumes are supported." })
        }

        const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
        resume = resumeContent.text
    }

    let interViewReportByAi
    try {
        interViewReportByAi = await generateInterviewReport({
            resume,
            selfDescription: selfDescription.trim(),
            jobDescription: jobDescription.trim()
        })
    } catch (error) {
        console.error("Interview strategy generation failed:", {
            status: error.status,
            message: error.message
        })

        if (error.status === 503) {
            return res.status(503).json({
                message: "The AI service is temporarily unavailable. Please try again in a moment."
            })
        }

        if (error.status === 429) {
            return res.status(429).json({
                message: "The AI service rate limit was reached. Please wait before trying again."
            })
        }

        return res.status(502).json({
            message: "The AI service could not generate your strategy. Please try again."
        })
    }

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resume || undefined,
        selfDescription: selfDescription.trim(),
        jobDescription: jobDescription.trim(),
        ...interViewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.findById(interviewReportId)

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }