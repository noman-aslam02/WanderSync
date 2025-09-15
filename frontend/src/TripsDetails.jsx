"use client"

import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { jsPDF } from "jspdf"

const EditTripModal = ({ isOpen, onClose, tripData, onUpdate }) => {
    const [currentStep, setCurrentStep] = useState(0)
    const [editData, setEditData] = useState({
        country: '',
        budget: '',
        people: '',
        days: '',
        interests: []
    })
    const [isUpdating, setIsUpdating] = useState(false)
    const [updateError, setUpdateError] = useState('')

    useEffect(() => {
        if (tripData && isOpen) {
            setEditData({
                country: tripData.country || '',
                budget: tripData.budget || '',
                people: tripData.people || '',
                days: tripData.days || '',
                interests: tripData.interests || []
            })
            setCurrentStep(0)
            setUpdateError('')
        }
    }, [tripData, isOpen])

    const steps = [
        { key: 'country', label: 'Destination Country', type: 'text', placeholder: 'e.g., Japan' },
        { key: 'budget', label: 'Total Budget ($)', type: 'number', placeholder: 'e.g., 2000' },
        { key: 'people', label: 'Number of Travelers', type: 'number', placeholder: 'e.g., 2' },
        { key: 'days', label: 'Number of Days', type: 'number', placeholder: 'e.g., 7' },
        { key: 'interests', label: 'Interests (comma-separated)', type: 'text', placeholder: 'e.g., hiking, culture, food' }
    ]

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1)
        }
    }

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1)
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        if (name === 'interests') {
            setEditData(prev => ({ ...prev, [name]: value.split(',').map(item => item.trim()).filter(item => item) }))
        } else {
            setEditData(prev => ({ ...prev, [name]: value }))
        }
    }

    const handleSubmit = async () => {
        setIsUpdating(true)
        setUpdateError('')
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`http://localhost:5000/api/trip/${tripData.id}/update`, {
                method: 'POST',
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(editData)
            })
            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to update trip')
            }
            await response.json()
            onUpdate() // Refetch trip data
            onClose()
        } catch (error) {
            setUpdateError(error.message)
        } finally {
            setIsUpdating(false)
        }
    }

    if (!isOpen) return null

    const currentStepData = steps[currentStep]

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Edit Trip Plan</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                </div>

                {/* Progress indicator */}
                <div className="flex justify-between mb-6">
                    {steps.map((_, index) => (
                        <div key={index} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                            index <= currentStep ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'
                        }`}>
                            {index + 1}
                        </div>
                    ))}
                </div>

                {/* Current step content */}
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        {currentStepData.label}
                    </label>
                    <input
                        type={currentStepData.type}
                        name={currentStepData.key}
                        value={currentStepData.key === 'interests' ? (editData[currentStepData.key] || []).join(', ') : editData[currentStepData.key]}
                        onChange={handleInputChange}
                        placeholder={currentStepData.placeholder}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        min={currentStepData.type === 'number' ? 1 : undefined}
                    />
                </div>

                {/* Error message */}
                {updateError && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-xl">
                        {updateError}
                    </div>
                )}

                {/* Navigation buttons */}
                <div className="flex justify-between">
                    <button
                        onClick={handlePrevious}
                        disabled={currentStep === 0}
                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                    >
                        Previous
                    </button>
                    {currentStep < steps.length - 1 ? (
                        <button
                            onClick={handleNext}
                            className="px-6 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors"
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={isUpdating}
                            className="px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isUpdating ? 'Updating...' : 'Update Trip'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

const TripDetailsPage = () => {
    const [isLoading, setIsLoading] = useState(false)
    const { id } = useParams()
    const [tripData, setTripData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)

    useEffect(() => {
        const fetchTrip = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`http://localhost:5000/api/trip/${id}`, {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    },
                    credentials: "include"
                })
                if (!response.ok) {
                    throw new Error("Failed to fetch trip details")
                }
                const data = await response.json()
                setTripData(data.trip)
            } catch (e) {
                setError("Failed to load trip details")
            } finally {
                setLoading(false)
            }
        }
        fetchTrip()
    }, [id])

    const refetchTrip = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`http://localhost:5000/api/trip/${id}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                credentials: "include"
            })
            if (!response.ok) {
                throw new Error("Failed to fetch trip details")
            }
            const data = await response.json()
            setTripData(data.trip)
        } catch (e) {
            setError("Failed to refresh trip details")
        }
    }

    const generateEnhancedPDF = () => {
        if (!tripData) {
            alert("Trip data not loaded yet.")
            return
        }
        setIsLoading(true)

        // Simulate loading time for better UX
        setTimeout(() => {
            try {
                const doc = new jsPDF("p", "mm", "a4")

                // Page dimensions
                const pageWidth = doc.internal.pageSize.getWidth()
                const pageHeight = doc.internal.pageSize.getHeight()
                const margin = 20
                const contentWidth = pageWidth - margin * 2
                let yPosition = margin

                // Colors
                const primaryColor = [242, 104, 17] // #F26811
                const secondaryColor = [75, 85, 99] // #4b5563
                const textColor = [55, 65, 81] // #374151
                const lightGray = [243, 244, 246] // #f3f4f6

                // Helper function to add new page if needed
                function checkPageBreak(requiredSpace) {
                    if (yPosition + requiredSpace > pageHeight - margin) {
                        doc.addPage()
                        yPosition = margin
                        return true
                    }
                    return false
                }

                // Header with gradient effect simulation
                doc.setFillColor(...lightGray)
                doc.rect(0, 0, pageWidth, 60, "F")

                // Main title
                doc.setFont("helvetica", "bold")
                doc.setFontSize(28)
                doc.setTextColor(...primaryColor)
                doc.text("TRIP DETAILS", pageWidth / 2, 25, { align: "center" })

                // Subtitle
                doc.setFontSize(14)
                doc.setTextColor(...secondaryColor)
                doc.text("Your Personalized Travel Adventure", pageWidth / 2, 35, { align: "center" })

                // Decorative line
                doc.setDrawColor(...primaryColor)
                doc.setLineWidth(2)
                doc.line(pageWidth / 2 - 30, 40, pageWidth / 2 + 30, 40)

                yPosition = 70

                // Country name with styling
                doc.setFont("helvetica", "bold")
                doc.setFontSize(24)
                doc.setTextColor(...primaryColor)
                doc.text((tripData.country || "").toUpperCase(), pageWidth / 2, yPosition, { align: "center" })
                yPosition += 15

                // Stats section with boxes
                const statsY = yPosition
                const boxWidth = (contentWidth - 20) / 3
                const boxHeight = 35

                // Budget box
                doc.setFillColor(255, 247, 237) // Light orange
                doc.roundedRect(margin, statsY, boxWidth, boxHeight, 5, 5, "F")
                doc.setDrawColor(...primaryColor)
                doc.setLineWidth(1)
                doc.roundedRect(margin, statsY, boxWidth, boxHeight, 5, 5, "S")

                doc.setFont("helvetica", "normal")
                doc.setFontSize(10)
                doc.setTextColor(...secondaryColor)
                doc.text("BUDGET", margin + boxWidth / 2, statsY + 12, { align: "center" })

                doc.setFont("helvetica", "bold")
                doc.setFontSize(18)
                doc.setTextColor(...primaryColor)
                doc.text(`$${tripData.budget}`, margin + boxWidth / 2, statsY + 25, { align: "center" })

                // Travelers box
                doc.setFillColor(240, 253, 244) // Light green
                doc.roundedRect(margin + boxWidth + 10, statsY, boxWidth, boxHeight, 5, 5, "F")
                doc.setDrawColor(16, 185, 129)
                doc.roundedRect(margin + boxWidth + 10, statsY, boxWidth, boxHeight, 5, 5, "S")

                doc.setFont("helvetica", "normal")
                doc.setFontSize(10)
                doc.setTextColor(...secondaryColor)
                doc.text("TRAVELERS", margin + boxWidth + 10 + boxWidth / 2, statsY + 12, { align: "center" })

                doc.setFont("helvetica", "bold")
                doc.setFontSize(18)
                doc.setTextColor(16, 185, 129)
                doc.text(`${tripData.people}`, margin + boxWidth + 10 + boxWidth / 2, statsY + 25, { align: "center" })

                // Duration box
                doc.setFillColor(239, 246, 255) // Light blue
                doc.roundedRect(margin + (boxWidth + 10) * 2, statsY, boxWidth, boxHeight, 5, 5, "F")
                doc.setDrawColor(59, 130, 246)
                doc.roundedRect(margin + (boxWidth + 10) * 2, statsY, boxWidth, boxHeight, 5, 5, "S")

                doc.setFont("helvetica", "normal")
                doc.setFontSize(10)
                doc.setTextColor(...secondaryColor)
                doc.text("DURATION", margin + (boxWidth + 10) * 2 + boxWidth / 2, statsY + 12, { align: "center" })

                doc.setFont("helvetica", "bold")
                doc.setFontSize(18)
                doc.setTextColor(59, 130, 246)
                doc.text(`${tripData.days} days`, margin + (boxWidth + 10) * 2 + boxWidth / 2, statsY + 25, { align: "center" })

                yPosition = statsY + boxHeight + 25

                // Itinerary section header
                checkPageBreak(30)

                doc.setFillColor(...lightGray)
                doc.roundedRect(margin, yPosition - 5, contentWidth, 20, 5, 5, "F")

                doc.setFont("helvetica", "bold")
                doc.setFontSize(16)
                doc.setTextColor(...primaryColor)
                doc.text("🗺️  YOUR TRIP PLAN DETAILS", margin + 5, yPosition + 7)
                yPosition += 25

                // Process itinerary text with better formatting
                const itineraryLines = (tripData.itinerary || "").split("\n")
                doc.setFont("helvetica", "normal")
                doc.setFontSize(10)
                doc.setTextColor(...textColor)

                for (const line of itineraryLines) {
                    if (line.trim() === "") {
                        yPosition += 4
                        continue
                    }

                    checkPageBreak(15)

                    // Handle different text styles
                    if (line.startsWith("**") && line.endsWith("**")) {
                        // Bold headers
                        doc.setFont("helvetica", "bold")
                        doc.setFontSize(12)
                        doc.setTextColor(...primaryColor)
                        const headerText = line.replace(/\*\*/g, "")
                        doc.text(headerText, margin, yPosition)
                        yPosition += 8
                    } else if (line.startsWith("- ")) {
                        // Bullet points
                        doc.setFont("helvetica", "normal")
                        doc.setFontSize(10)
                        doc.setTextColor(...textColor)
                        const bulletText = line.substring(2)
                        const wrappedText = doc.splitTextToSize(bulletText, contentWidth - 10)
                        doc.text("•", margin, yPosition)
                        doc.text(wrappedText, margin + 8, yPosition)
                        yPosition += wrappedText.length * 5 + 2
                    } else {
                        // Regular text
                        doc.setFont("helvetica", "normal")
                        doc.setFontSize(10)
                        doc.setTextColor(...textColor)
                        const wrappedText = doc.splitTextToSize(line, contentWidth)
                        doc.text(wrappedText, margin, yPosition)
                        yPosition += wrappedText.length * 5 + 2
                    }
                }

                // Footer
                const footerY = pageHeight - 30
                doc.setDrawColor(...primaryColor)
                doc.setLineWidth(1)
                doc.line(margin, footerY, pageWidth - margin, footerY)

                doc.setFont("helvetica", "normal")
                doc.setFontSize(8)
                doc.setTextColor(...secondaryColor)
                doc.text("Generated by Trip Planner Pro", margin, footerY + 8)
                doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth - margin, footerY + 8, {
                    align: "right",
                })

                // Add page numbers
                const pageCount = doc.internal.getNumberOfPages()
                for (let i = 1; i <= pageCount; i++) {
                    doc.setPage(i)
                    doc.setFont("helvetica", "normal")
                    doc.setFontSize(8)
                    doc.setTextColor(...secondaryColor)
                    doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: "center" })
                }

                // Save the PDF
                doc.save(`${(tripData.country || "trip").toLowerCase()}-trip-details.pdf`)
            } catch (error) {
                console.error("Error generating PDF:", error)
                alert("Error generating PDF. Please try again.")
            } finally {
                setIsLoading(false)
            }
        }, 1500)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading trip details...</p>
                </div>
            </div>
        )
    }

    if (error || !tripData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-slate-50 flex items-center justify-center">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <p className="text-red-600 text-lg font-semibold mb-4">{error || "Trip not found"}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-slate-50 relative overflow-hidden">
            {/* Floating animated shapes */}
            <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute w-48 h-48 bg-orange-500 rounded-full filter blur-3xl opacity-20 top-[10%] left-[10%] animate-pulse"></div>
                <div className="absolute w-36 h-36 bg-green-100 rounded-full filter blur-3xl opacity-20 top-[20%] right-[15%] animate-pulse delay-1000"></div>
                <div className="absolute w-44 h-44 bg-orange-300 rounded-full filter blur-3xl opacity-20 bottom-[20%] left-[20%] animate-pulse delay-2000"></div>
            </div>

            <div className="max-w-6xl mx-auto p-8 relative z-20">
                {/* Header */}
                <div className="text-center bg-green-50/80 b p-16  mb-8 ">
                    <h1 className="text-6xl font-bold bg-gradient-to-r from-gray-800 via-gray-600 to-gray-800 bg-clip-text text-transparent mb-4">
                        Trip Details
                    </h1>
                    <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-orange-400 mx-auto mb-6 rounded-full"></div>
                    <p className="text-gray-600 text-xl font-medium">Your personalized travel adventure awaits</p>
                </div>

                {/* Main trip card */}
                <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/20 hover:transform hover:-translate-y-2 transition-all duration-300">
                    {/* Trip title */}
                    <div className="text-center mb-12">
                        <h2 className="text-5xl font-bold bg-gradient-to-r from-orange-500 via-orange-400 to-orange-600 bg-clip-text text-transparent mb-4">
                            {tripData.country.toUpperCase()}
                        </h2>
                        <div className="w-36 h-1 bg-gradient-to-r from-orange-500 to-orange-400 mx-auto mb-6 rounded-full"></div>
                        <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors"
                        >
                            ✏️ Edit Trip
                        </button>
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                        {/* Budget card */}
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-8 rounded-2xl border border-orange-200 hover:transform hover:-translate-y-2 hover:scale-105 transition-all duration-300 cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="w-15 h-15 bg-gradient-to-br from-orange-500 to-orange-400 rounded-xl flex items-center justify-center text-2xl shadow-lg hover:transform hover:scale-110 hover:rotate-3 transition-all duration-300">
                                    💰
                                </div>
                                <div>
                                    <h3 className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">Budget</h3>
                                    <p className="text-3xl font-bold text-gray-800">${tripData.budget}</p>
                                </div>
                            </div>
                        </div>

                        {/* Travelers card */}
                        <div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-2xl border border-green-200 hover:transform hover:-translate-y-2 hover:scale-105 transition-all duration-300 cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="w-15 h-15 bg-gradient-to-br from-green-500 to-green-400 rounded-xl flex items-center justify-center text-2xl shadow-lg hover:transform hover:scale-110 hover:rotate-3 transition-all duration-300">
                                    👥
                                </div>
                                <div>
                                    <h3 className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">Travelers</h3>
                                    <p className="text-3xl font-bold text-gray-800">{tripData.people}</p>
                                </div>
                            </div>
                        </div>

                     
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                          {/* Duration card */}
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl border border-blue-200 hover:transform hover:-translate-y-2 hover:scale-105 transition-all duration-300 cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="w-15 h-15 bg-gradient-to-br from-blue-500 to-blue-400 rounded-xl flex items-center justify-center text-2xl shadow-lg hover:transform hover:scale-110 hover:rotate-3 transition-all duration-300">
                                    📅
                                </div>
                                <div>
                                    <h3 className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">Duration</h3>
                                    <p className="text-3xl font-bold text-gray-800">{tripData.days} days</p>
                                </div>
                            </div>
                        </div>

                        {/* Interests card */}
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-2xl border border-purple-200 hover:transform hover:-translate-y-2 hover:scale-105 transition-all duration-300 cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="w-15 h-15 bg-gradient-to-br from-purple-500 to-purple-400 rounded-xl flex items-center justify-center text-2xl shadow-lg hover:transform hover:scale-110 hover:rotate-3 transition-all duration-300">
                                    🎯
                                </div>
                                <div>
                                    <h3 className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">Interests</h3>
                                    <p className="text-lg font-bold text-gray-800">{(tripData.interests || []).join(', ') || 'None'}</p>
                                </div>
                            </div>
                        </div>

                     
                    </div>

                    {/* Itinerary section */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-10 rounded-3xl border border-gray-200 mb-8">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-400 rounded-xl flex items-center justify-center text-xl shadow-lg">
                                🗺️
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800">Your Trip Plan Details</h3>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-inner border border-gray-100">
                            <div className="whitespace-pre-wrap leading-relaxed text-gray-700 font-medium">{tripData.itinerary}</div>
                        </div>
                    </div>

                    {/* Download section */}
                    <div className="text-center">
                        <button
                            onClick={generateEnhancedPDF}
                            disabled={isLoading}
                            className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-orange-500 to-orange-400 text-white border-none rounded-2xl text-lg font-semibold cursor-pointer transition-all duration-300 shadow-lg hover:transform hover:-translate-y-1 hover:scale-105 hover:shadow-2xl active:transform active:-translate-y-0.5 active:scale-102 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500"></span>
                            <span className="text-2xl">📄</span>
                            {isLoading ? "Generating PDF..." : "Download Enhanced PDF Record"}
                        </button>
                    </div>

                    {/* Loading indicator */}
                    {isLoading && (
                        <div className="text-center mt-8">
                            <div className="w-12 h-12 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-600">Generating your beautiful PDF...</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Trip Modal */}
            <EditTripModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                tripData={tripData}
                onUpdate={refetchTrip}
            />
        </div>
    )
}

export default TripDetailsPage
