'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { PropertyWithRelations } from '@/app/api/properties/helpers'
import { PropertyPurpose, PropertyStatus } from '@prisma/client'

interface HostStats {
  totalProperties: number
  activeListings: number
  pendingApproval: number
  totalBookings: number
  monthlyRevenue: number
  occupancyRate: number
}

interface Booking {
  id: string
  propertyId: string
  propertyTitle: string
  guestName: string
  checkIn: string
  checkOut: string
  totalPrice: number
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
  bookingType: 'SHORT_STAY' | 'LONG_LEASE' | 'SALE_INQUIRY'
}

export default function HostDashboard() {
  const [stats, setStats] = useState<HostStats>({
    totalProperties: 0,
    activeListings: 0,
    pendingApproval: 0,
    totalBookings: 0,
    monthlyRevenue: 0,
    occupancyRate: 0
  })
  const [recentProperties, setRecentProperties] = useState<PropertyWithRelations[]>([])
  const [recentBookings, setRecentBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchHostData()
  }, [])

  const fetchHostData = async () => {
    try {
      setLoading(true)
      // TODO: Replace with actual API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock stats data
      setStats({
        totalProperties: 8,
        activeListings: 6,
        pendingApproval: 2,
        totalBookings: 24,
        monthlyRevenue: 12500,
        occupancyRate: 78
      })

      // Mock recent properties
      const mockProperties: PropertyWithRelations[] = [
        {
          id: '1',
          title: 'Luxury Downtown Apartment',
          description: 'Beautiful luxury apartment with amazing city views in the heart of downtown',
          type: 'APARTMENT',
          purpose: 'RENT',
          pricePerNight: 200,
          rentPrice: 3500,
          salePrice: null,
          maxGuests: 4,
          bedrooms: 2,
          bathrooms: 2,
          area: 1200,
          areaUnit: 'sqft',
          yearBuilt: 2020,
          plotArea: null,
          isFurnished: true,
          ownershipType: null,
          possessionDate: null,
          propertyAge: 'NEW_CONSTRUCTION',
          floorNumber: 15,
          totalFloors: 25,
          facing: 'North',
          maintenanceFee: 300,
          parkingSpaces: 1,
          instantBook: true,
          checkInTime: '15:00',
          checkOutTime: '11:00',
          minStay: 2,
          maxStay: 30,
          address: '123 Downtown Ave',
          city: 'New York',
          state: 'NY',
          country: 'USA',
          neighborhood: 'Financial District',
          latitude: 40.7081,
          longitude: -74.0112,
          status: 'ACTIVE',
          isFeatured: true,
          isDeleted: false,
          isVerified: true,
          policies: {},
          highlights: ['City View', 'Concierge', 'Gym', 'Pool'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          hostId: '1',
          agentId: null,
          host: {
            id: '1',
            name: 'You',
            email: 'host@example.com',
            phone: '+1234567890',
            avatar: null,
            isAgent: false,
            agencyName: null
          },
          agent: null,
          media: [
            {
              id: '1',
              url: '/api/placeholder/400/300',
              type: 'IMAGE',
              isFeatured: true,
              order: 0,
              caption: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              propertyId: '1'
            }
          ],
          amenities: [],
          facilities: [],
          reviews: [
            {
              overallRating: 4.8,
              ratingCleanliness: 5,
              ratingComfort: 5,
              ratingLocation: 5,
              ratingValue: 4,
              ratingAccuracy: 5,
              ratingCommunication: 5,
              comment: 'Amazing apartment with stunning views!',
              createdAt: new Date().toISOString(),
              user: {
                id: '2',
                name: 'Sarah Johnson',
                avatar: null
              }
            }
          ],
          availability: [],
          saleInquiries: [],
          favoriteProperties: []
        },
        {
          id: '2',
          title: 'Modern Villa with Pool',
          description: 'Stunning modern villa with private pool and garden',
          type: 'VILLA',
          purpose: 'SALE',
          pricePerNight: null,
          rentPrice: null,
          salePrice: 1250000,
          maxGuests: null,
          bedrooms: 4,
          bathrooms: 3,
          area: 2800,
          areaUnit: 'sqft',
          yearBuilt: 2018,
          plotArea: 5000,
          isFurnished: false,
          ownershipType: 'FREEHOLD',
          possessionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          propertyAge: 'RESALE',
          floorNumber: null,
          totalFloors: null,
          facing: 'South',
          maintenanceFee: 450,
          parkingSpaces: 3,
          instantBook: false,
          checkInTime: null,
          checkOutTime: null,
          minStay: null,
          maxStay: null,
          address: '456 Hillside Road',
          city: 'Los Angeles',
          state: 'CA',
          country: 'USA',
          neighborhood: 'Beverly Hills',
          latitude: 34.0901,
          longitude: -118.4065,
          status: 'ACTIVE',
          isFeatured: false,
          isDeleted: false,
          isVerified: true,
          policies: {},
          highlights: ['Private Pool', 'Garden', 'Mountain View', 'Garage'],
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString(),
          hostId: '1',
          agentId: null,
          host: {
            id: '1',
            name: 'You',
            email: 'host@example.com',
            phone: '+1234567890',
            avatar: null,
            isAgent: false,
            agencyName: null
          },
          agent: null,
          media: [
            {
              id: '2',
              url: '/api/placeholder/400/300',
              type: 'IMAGE',
              isFeatured: true,
              order: 0,
              caption: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              propertyId: '2'
            }
          ],
          amenities: [],
          facilities: [],
          reviews: [],
          availability: [],
          saleInquiries: [],
          favoriteProperties: []
        }
      ]

      setRecentProperties(mockProperties)

      // Mock recent bookings
      setRecentBookings([
        {
          id: '1',
          propertyId: '1',
          propertyTitle: 'Luxury Downtown Apartment',
          guestName: 'Michael Brown',
          checkIn: '2024-02-15',
          checkOut: '2024-02-20',
          totalPrice: 1000,
          status: 'CONFIRMED',
          bookingType: 'SHORT_STAY'
        },
        {
          id: '2',
          propertyId: '1',
          propertyTitle: 'Luxury Downtown Apartment',
          guestName: 'Emily Davis',
          checkIn: '2024-02-22',
          checkOut: '2024-02-28',
          totalPrice: 1200,
          status: 'PENDING',
          bookingType: 'SHORT_STAY'
        },
        {
          id: '3',
          propertyId: '2',
          propertyTitle: 'Modern Villa with Pool',
          guestName: 'Robert Wilson',
          checkIn: null,
          checkOut: null,
          totalPrice: 0,
          status: 'PENDING',
          bookingType: 'SALE_INQUIRY'
        }
      ])
    } catch (error) {
      console.error('Error fetching host data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getBookingTypeIcon = (type: string) => {
    switch (type) {
      case 'SHORT_STAY':
        return '🏨'
      case 'LONG_LEASE':
        return '📅'
      case 'SALE_INQUIRY':
        return '💰'
      default:
        return '📝'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-20 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Host Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage your properties and bookings</p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/host/properties/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2"
              >
                <span>+</span>
                <span>Add New Property</span>
              </Link>
              <button 
                onClick={fetchHostData}
                className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Properties */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <span className="text-2xl">🏠</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Properties</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProperties}</p>
              </div>
            </div>
            <div className="mt-4">
              <Link 
                href="/host/properties"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all properties →
              </Link>
            </div>
          </div>

          {/* Active Listings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <span className="text-2xl">✅</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeListings}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <span>{Math.round((stats.activeListings / stats.totalProperties) * 100)}% active</span>
            </div>
          </div>

          {/* Monthly Revenue */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <span className="text-2xl">💰</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${stats.monthlyRevenue.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <span>↑ 12% from last month</span>
            </div>
          </div>

          {/* Occupancy Rate */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-orange-100 text-orange-600 mr-4">
                <span className="text-2xl">📊</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Occupancy Rate</p>
                <p className="text-2xl font-bold text-gray-900">{stats.occupancyRate}%</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-orange-600 h-2 rounded-full" 
                  style={{ width: `${stats.occupancyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link
            href="/host/properties"
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all text-center group"
          >
            <div className="text-2xl mb-2 text-blue-600">🏠</div>
            <div className="font-medium text-gray-900">My Properties</div>
            <div className="text-sm text-gray-600 mt-1">Manage listings</div>
          </Link>

          <Link
            href="/host/bookings"
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-green-300 hover:shadow-md transition-all text-center group"
          >
            <div className="text-2xl mb-2 text-green-600">📅</div>
            <div className="font-medium text-gray-900">Bookings</div>
            <div className="text-sm text-gray-600 mt-1">View reservations</div>
          </Link>

          <Link
            href="/host/calendar"
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all text-center group"
          >
            <div className="text-2xl mb-2 text-purple-600">📆</div>
            <div className="font-medium text-gray-900">Calendar</div>
            <div className="text-sm text-gray-600 mt-1">Availability</div>
          </Link>

          <Link
            href="/host/analytics"
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-orange-300 hover:shadow-md transition-all text-center group"
          >
            <div className="text-2xl mb-2 text-orange-600">📈</div>
            <div className="font-medium text-gray-900">Analytics</div>
            <div className="text-sm text-gray-600 mt-1">Performance</div>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Properties */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Recent Properties</h2>
                <Link 
                  href="/host/properties"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All
                </Link>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {recentProperties.map((property) => (
                  <div key={property.id} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                    <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                      {property.media && property.media.length > 0 ? (
                        <img 
                          src={property.media[0].url} 
                          alt={property.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          🏠
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900 truncate">{property.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {property.city}, {property.country}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-green-600">
                            {property.purpose === 'RENT' 
                              ? `$${property.rentPrice || property.pricePerNight}/${property.rentPrice ? 'month' : 'night'}`
                              : `$${property.salePrice?.toLocaleString()}`
                            }
                          </div>
                          <div className={`text-xs px-2 py-1 rounded-full mt-1 ${
                            property.status === 'ACTIVE' 
                              ? 'bg-green-100 text-green-800' 
                              : property.status === 'DRAFT'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {property.status}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        {property.bedrooms && <span>{property.bedrooms} beds</span>}
                        {property.bathrooms && <span>{property.bathrooms} baths</span>}
                        {property.area && <span>{property.area} {property.areaUnit}</span>}
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center space-x-2">
                          {property.isVerified && (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Verified</span>
                          )}
                          {property.isFeatured && (
                            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Featured</span>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            href={`/host/properties/edit/${property.id}`}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Edit
                          </Link>
                          <Link
                            href={`/properties/${property.id}`}
                            className="text-xs text-gray-600 hover:text-gray-700 font-medium"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Bookings & Inquiries */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
                <Link 
                  href="/host/bookings"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All
                </Link>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">
                          {getBookingTypeIcon(booking.bookingType)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{booking.propertyTitle}</h3>
                          <p className="text-sm text-gray-600">By {booking.guestName}</p>
                        </div>
                      </div>
                      <div className={`text-xs px-2 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                      {booking.checkIn && booking.checkOut ? (
                        <>
                          <div>
                            <span className="font-medium">Check-in:</span>{' '}
                            {new Date(booking.checkIn).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Check-out:</span>{' '}
                            {new Date(booking.checkOut).toLocaleDateString()}
                          </div>
                        </>
                      ) : (
                        <div className="col-span-2">
                          <span className="font-medium">Type:</span> Sale Inquiry
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div className="font-semibold text-green-600">
                        {booking.totalPrice > 0 ? `$${booking.totalPrice}` : 'Price on inquiry'}
                      </div>
                      <div className="flex space-x-2">
                        <button className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors">
                          {booking.bookingType === 'SALE_INQUIRY' ? 'Respond' : 'Manage'}
                        </button>
                        <button className="text-xs border border-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-50 transition-colors">
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Empty state for no bookings */}
              {recentBookings.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📅</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                  <p className="text-gray-600 mb-4">Your booking activity will appear here</p>
                  <Link
                    href="/host/properties/create"
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    List Your First Property
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Performance Overview</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-2">{stats.totalBookings}</div>
                <div className="text-sm font-medium text-gray-900">Total Bookings</div>
                <div className="text-xs text-gray-600 mt-1">All time</div>
              </div>
              
              <div className="text-center p-4 border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-2">4.8</div>
                <div className="text-sm font-medium text-gray-900">Average Rating</div>
                <div className="text-xs text-gray-600 mt-1">Based on 42 reviews</div>
              </div>
              
              <div className="text-center p-4 border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-2">92%</div>
                <div className="text-sm font-medium text-gray-900">Response Rate</div>
                <div className="text-xs text-gray-600 mt-1">Within 2 hours</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}