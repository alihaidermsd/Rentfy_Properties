'use client'

import { useState, useEffect } from 'react'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { PropertyWithRelations } from '@/app/api/properties/helpers'

interface DashboardStats {
  totalUsers: number
  totalProperties: number
  pendingApprovals: number
  totalRevenue: number
  activeListings: number
  verifiedProperties: number
}

interface RecentActivity {
  id: string
  type: 'property_created' | 'property_approved' | 'user_registered' | 'payment_received'
  description: string
  timestamp: string
  user: {
    name: string
    email: string
  }
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalProperties: 0,
    pendingApprovals: 0,
    totalRevenue: 0,
    activeListings: 0,
    verifiedProperties: 0
  })
  const [recentProperties, setRecentProperties] = useState<PropertyWithRelations[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      // TODO: Replace with actual API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock data
      setStats({
        totalUsers: 1247,
        totalProperties: 856,
        pendingApprovals: 23,
        totalRevenue: 124500,
        activeListings: 623,
        verifiedProperties: 412
      })

      // Mock recent properties
      const mockProperties: PropertyWithRelations[] = [
        {
          id: '1',
          title: 'Luxury Apartment in Downtown',
          description: 'Beautiful luxury apartment with amazing city views',
          type: 'APARTMENT',
          purpose: 'RENT',
          pricePerNight: 150,
          rentPrice: 2500,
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
          floorNumber: 12,
          totalFloors: 25,
          facing: 'North',
          maintenanceFee: 200,
          parkingSpaces: 1,
          instantBook: true,
          checkInTime: '14:00',
          checkOutTime: '11:00',
          minStay: 2,
          maxStay: 30,
          address: '123 Main St',
          city: 'New York',
          state: 'NY',
          country: 'USA',
          neighborhood: 'Downtown',
          latitude: 40.7128,
          longitude: -74.0060,
          status: 'ACTIVE',
          isFeatured: true,
          isDeleted: false,
          isVerified: true,
          policies: {},
          highlights: ['City View', 'Swimming Pool', 'Gym'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          hostId: '1',
          agentId: null,
          host: {
            id: '1',
            name: 'John Doe',
            email: 'john@example.com',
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
              overallRating: 4.5,
              ratingCleanliness: 5,
              ratingComfort: 4,
              ratingLocation: 5,
              ratingValue: 4,
              ratingAccuracy: 5,
              ratingCommunication: 4,
              comment: 'Great place!',
              createdAt: new Date().toISOString(),
              user: {
                id: '2',
                name: 'Jane Smith',
                avatar: null
              }
            }
          ],
          availability: [],
          saleInquiries: [],
          favoriteProperties: []
        }
      ]

      setRecentProperties(mockProperties)

      // Mock recent activity
      setRecentActivity([
        {
          id: '1',
          type: 'property_created',
          description: 'New property listed: Luxury Apartment in Downtown',
          timestamp: new Date().toISOString(),
          user: { name: 'John Doe', email: 'john@example.com' }
        },
        {
          id: '2',
          type: 'user_registered',
          description: 'New user registered: Sarah Wilson',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          user: { name: 'Sarah Wilson', email: 'sarah@example.com' }
        },
        {
          id: '3',
          type: 'payment_received',
          description: 'Payment received: $2,500 for booking #12345',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          user: { name: 'Mike Johnson', email: 'mike@example.com' }
        }
      ])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'property_created':
        return '🏠'
      case 'property_approved':
        return '✅'
      case 'user_registered':
        return '👤'
      case 'payment_received':
        return '💰'
      default:
        return '📝'
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'property_created':
        return 'text-blue-600'
      case 'property_approved':
        return 'text-green-600'
      case 'user_registered':
        return 'text-purple-600'
      case 'payment_received':
        return 'text-yellow-600'
      default:
        return 'text-gray-600'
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
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage your platform and monitor activity</p>
            </div>
            <div className="flex space-x-3">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Refresh Data
              </button>
              <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <span className="text-2xl">👥</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <span>↑ 12% from last month</span>
            </div>
          </div>

          {/* Total Properties */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <span className="text-2xl">🏠</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Properties</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProperties.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <span>↑ 8% from last month</span>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                <span className="text-2xl">⏳</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingApprovals}</p>
              </div>
            </div>
            <div className="mt-4">
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Review all →
              </button>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <span className="text-2xl">💰</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <span>↑ 15% from last month</span>
            </div>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Active Listings</h3>
              <span className="text-2xl font-bold text-green-600">{stats.activeListings}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${(stats.activeListings / stats.totalProperties) * 100}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {Math.round((stats.activeListings / stats.totalProperties) * 100)}% of total properties are active
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Verified Properties</h3>
              <span className="text-2xl font-bold text-blue-600">{stats.verifiedProperties}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${(stats.verifiedProperties / stats.totalProperties) * 100}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {Math.round((stats.verifiedProperties / stats.totalProperties) * 100)}% of properties are verified
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                    <div className={`text-2xl ${getActivityColor(activity.type)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.description}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500">By {activity.user.name}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleDateString()} at{' '}
                          {new Date(activity.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 text-center text-sm text-blue-600 hover:text-blue-700 font-medium py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                View All Activity
              </button>
            </div>
          </div>

          {/* Recent Properties */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Recent Properties</h2>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View All
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentProperties.map((property) => (
                  <div key={property.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{property.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {property.city}, {property.country}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>{property.bedrooms} beds</span>
                          <span>{property.bathrooms} baths</span>
                          <span>{property.area} {property.areaUnit}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">
                          {property.purpose === 'RENT' ? `$${property.rentPrice}/month` : `$${property.salePrice}`}
                        </div>
                        <div className={`text-xs px-2 py-1 rounded-full mt-1 ${
                          property.status === 'ACTIVE' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {property.status}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>By {property.host.name}</span>
                        {property.isVerified && (
                          <span className="text-green-600">✓ Verified</span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                          View
                        </button>
                        <button className="text-xs text-green-600 hover:text-green-700 font-medium">
                          Approve
                        </button>
                        <button className="text-xs text-red-600 hover:text-red-700 font-medium">
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-center">
                <div className="text-2xl mb-2">👥</div>
                <div className="font-medium text-gray-900">Manage Users</div>
                <div className="text-sm text-gray-600 mt-1">View all users</div>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors text-center">
                <div className="text-2xl mb-2">🏠</div>
                <div className="font-medium text-gray-900">Properties</div>
                <div className="text-sm text-gray-600 mt-1">Manage listings</div>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors text-center">
                <div className="text-2xl mb-2">💰</div>
                <div className="font-medium text-gray-900">Payments</div>
                <div className="text-sm text-gray-600 mt-1">View transactions</div>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors text-center">
                <div className="text-2xl mb-2">📊</div>
                <div className="font-medium text-gray-900">Reports</div>
                <div className="text-sm text-gray-600 mt-1">Generate reports</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}