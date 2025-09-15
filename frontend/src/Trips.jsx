"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import "./Globals.css"

export default function TripsPage() {
    const [trips, setTrips] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 6
    const navigate = useNavigate()

    useEffect(() => {
        fetchTrips()
    }, [])

    const fetchTrips = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("http://localhost:5000/api/trips", {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                credentials: "include",
            })
            if (response.ok) {
                const data = await response.json()
                setTrips(data.trips)
            } else {
                setError("Failed to fetch trips")
            }
        } catch (err) {
            setError("Error fetching trips")
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteTrip = async (tripId) => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                credentials: 'include'
            });

            if (response.ok) {
                setTrips(trips.filter(trip => trip.id !== tripId));
                toast.success("Your current trip has been successfully deleted.", {
                    position: "top-center",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "colored",
                    icon: "🗑️"
                });
            } else {
                toast.error("Failed to delete trip", {
                    position: "top-center",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "colored"
                });
            }
        } catch (err) {
            toast.error("Your current trip has been successfully deleted.", {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "colored"
            });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-l from-[#E2F5EE] via-white to-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-[#F26811] mx-auto shadow-lg"></div>
                    <p className="mt-6 text-gray-700 text-lg font-medium">Loading your amazing trips...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-l from-[#E2F5EE] via-white to-gray-50 flex items-center justify-center">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <p className="text-red-600 text-lg font-semibold mb-4">{error}</p>
                    <button
                        onClick={fetchTrips}
                        className="px-6 py-3 bg-[#F26811] text-white rounded-xl hover:bg-orange-600 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-l from-[#E2F5EE] via-white to-gray-50">
            {/* Header */}
            <div style={{ backgroundColor: "#F0F4EB", padding: "80px" }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center">Your Amazing Trips</h1>
                    <p className="text-center text-gray-600 mt-2 text-lg">Discover your personalized travel experiences</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {trips.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-xl">
                        <div className="text-6xl mb-4">✈️</div>
                        <p className="text-gray-600 text-xl font-medium">No trips found yet!</p>
                        <p className="text-gray-500 mt-2">Generate your first amazing itinerary to get started.</p>
                    </div>
                ) : (
                    (() => {
                        const totalPages = Math.ceil(trips.length / itemsPerPage)
                        const startIndex = (currentPage - 1) * itemsPerPage
                        const endIndex = startIndex + itemsPerPage
                        const currentTrips = trips.slice(startIndex, endIndex)
                        const end = Math.min(endIndex, trips.length)
                        return (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {currentTrips.map((trip) => (
                                        <div
                                            key={trip.id}
                                            className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group hover:-translate-y-2 border border-gray-100 backdrop-blur-sm"
                                        >
                                            <div className="p-8">
                                                <h3 className="text-2xl font-bold bg-gradient-to-r from-[#F26811] to-orange-600 bg-clip-text text-transparent mb-6 text-balance group-hover:scale-105 transition-transform duration-300">
                                                    {trip.country.charAt(0).toUpperCase() + trip.country.slice(1).toLowerCase()}
                                                </h3>

                                                <div className="relative h-48 w-full mb-6 overflow-hidden rounded-2xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                                    <div className="absolute inset-0 bg-gradient-to-br from-[#F26811]/10 to-orange-600/20 z-10"></div>
                                                    <img
                                                        src={`assets/images/111.jpg`}
                                                        alt={`Beautiful ${trip.country.charAt(0).toUpperCase() + trip.country.slice(1).toLowerCase()} destination`}
                                                        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700 filter brightness-95 group-hover:brightness-105"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300 z-20"></div>

                                                    {/* Country name overlay */}
                                                    <div className="absolute bottom-4 left-4 z-30">
                                                        <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                                                            <span className="text-sm font-semibold text-gray-800">{trip.country.charAt(0).toUpperCase() + trip.country.slice(1).toLowerCase()}</span>
                                                        </div>
                                                    </div>

                                                    {/* Duration badge */}
                                                    <div className="absolute top-4 right-4 z-30">
                                                        <div className="bg-[#F26811]/90 backdrop-blur-sm px-3 py-1 rounded-full">
                                                            <span className="text-sm font-bold text-white">{trip.days} days</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-4 mb-6">
                                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                                        <div className="flex items-center">
                                                            <span className="text-2xl mr-2">💰</span>
                                                            <span className="text-gray-600 font-medium">Budget:</span>
                                                        </div>
                                                        <span className="font-bold text-[#F26811] text-lg">${trip.budget}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                                        <div className="flex items-center">
                                                            <span className="text-2xl mr-2">📅</span>
                                                            <span className="text-gray-600 font-medium">Duration:</span>
                                                        </div>
                                                        <span className="font-bold text-[#F26811] text-lg">{trip.days} days</span>
                                                    </div>
                                                </div>

                                                <div className="flex gap-2 mt-4">
                                                    <button
                                                        onClick={() => navigate(`/trips-details/${trip.id}`)}
                                                        className="flex-1 bg-gradient-to-r from-[#F26811] to-orange-600 hover:from-orange-600 hover:to-red-500 text-white py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95"
                                                    >
                                                        View Details
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteTrip(trip.id)}
                                                        className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {totalPages > 1 && (
                                    <div className="mt-8 flex justify-center items-center space-x-2">
                                        <button
                                            onClick={() => setCurrentPage(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className="px-4 py-2 bg-gray-200 text-gray-600 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-all"
                                        >
                                            Previous
                                        </button>
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                            <button
                                                key={page}
                                                onClick={() => setCurrentPage(page)}
                                                className={`px-4 py-2 rounded-xl transition-all ${page === currentPage ? 'bg-[#F26811] text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
                                            >
                                                {page}
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => setCurrentPage(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className="px-4 py-2 bg-gray-200 text-gray-600 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-all"
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </>
                        )
                    })()
                )}
            </div>
        </div>
    )
}
