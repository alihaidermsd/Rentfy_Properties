'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { PropertyPurpose, PropertyType } from '@prisma/client'
import { PropertyWithRelations } from '@/app/api/properties/helpers'

interface SearchFilters {
  purpose: string
  type: string
  city: string
  state: string
  country: string
  neighborhood: string
  minPrice: string
  maxPrice: string
  minArea: string
  maxArea: string
  bedrooms: string
  bathrooms: string
  maxGuests: string
  parkingSpaces: string
  propertyAge: string
  furnished: string
  floorNumber: string
  instantBook: string
  featured: string
  verified: string
}

export default function SearchPageClient() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [properties, setProperties] = useState<PropertyWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState<SearchFilters>({
    purpose: searchParams.get('purpose') || '',
    type: searchParams.get('type') || '',
    city: searchParams.get('city') || '',
    state: searchParams.get('state') || '',
    country: searchParams.get('country') || '',
    neighborhood: searchParams.get('neighborhood') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minArea: searchParams.get('minArea') || '',
    maxArea: searchParams.get('maxArea') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    maxGuests: searchParams.get('maxGuests') || '',
    parkingSpaces: searchParams.get('parkingSpaces') || '',
    propertyAge: searchParams.get('propertyAge') || '',
    furnished: searchParams.get('furnished') || '',
    floorNumber: searchParams.get('floorNumber') || '',
    instantBook: searchParams.get('instantBook') || '',
    featured: searchParams.get('featured') || '',
    verified: searchParams.get('verified') || '',
  })

  const searchProperties = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const queryParams = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          queryParams.append(key, value)
        }
      })

      const url = `/api/properties?${queryParams.toString()}`
      const response = await fetch(url)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to search properties')
      }

      setProperties(data.data || [])
    } catch (err: any) {
      setError(err.message)
      console.error('Error searching properties:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    searchProperties()
  }, [searchProperties])

  const updateFilters = (newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const applyFilters = () => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.append(key, value)
      }
    })
    router.push(`/search?${params.toString()}`)
  }

  const clearFilters = () => {
    const clearedFilters = Object.fromEntries(
      Object.keys(filters).map(key => [key, ''])
    ) as SearchFilters
    setFilters(clearedFilters)
    router.push('/search')
  }

  const getPropertyTypeOptions = () => {
    return Object.values(PropertyType).map(type => ({
      value: type,
      label: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    }))
  }

  const getPropertyAgeOptions = () => {
    return [
      { value: 'NEW_CONSTRUCTION', label: 'New Construction' },
      { value: 'UNDER_CONSTRUCTION', label: 'Under Construction' },
      { value: 'RESALE', label: 'Resale' },
      { value: 'OLD', label: 'Old' }
    ]
  }

  const activeFilterCount = Object.values(filters).filter(value => value).length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Find Your Perfect Property
          </h1>
          <p className="text-gray-600 mt-2">
            Discover amazing rental properties and homes for sale
          </p>
        </div>

        {/* Quick Purpose Toggle */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateFilters({ purpose: '' })}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                !filters.purpose
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Properties
            </button>
            <button
              onClick={() => updateFilters({ purpose: PropertyPurpose.RENT })}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filters.purpose === PropertyPurpose.RENT
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🏠 For Rent
            </button>
            <button
              onClick={() => updateFilters({ purpose: PropertyPurpose.SALE })}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filters.purpose === PropertyPurpose.SALE
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              💰 For Sale
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="City, neighborhood, or address"
                  value={filters.city}
                  onChange={(e) => updateFilters({ city: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Property Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => updateFilters({ type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Any Type</option>
                  {getPropertyTypeOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {filters.purpose === PropertyPurpose.RENT && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guests
                  </label>
                  <input
                    type="number"
                    placeholder="Number of guests"
                    min="1"
                    value={filters.maxGuests}
                    onChange={(e) => updateFilters({ maxGuests: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="bg-white text-gray-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <button
                onClick={applyFilters}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Search
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold mb-4">Advanced Filters</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Price
                  </label>
                  <input
                    type="number"
                    placeholder="Min price"
                    min="0"
                    value={filters.minPrice}
                    onChange={(e) => updateFilters({ minPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Price
                  </label>
                  <input
                    type="number"
                    placeholder="Max price"
                    min="0"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilters({ maxPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Area Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Area ({filters.purpose === PropertyPurpose.SALE ? 'sq ft' : 'any'})
                  </label>
                  <input
                    type="number"
                    placeholder="Min area"
                    min="0"
                    value={filters.minArea}
                    onChange={(e) => updateFilters({ minArea: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Area ({filters.purpose === PropertyPurpose.SALE ? 'sq ft' : 'any'})
                  </label>
                  <input
                    type="number"
                    placeholder="Max area"
                    min="0"
                    value={filters.maxArea}
                    onChange={(e) => updateFilters({ maxArea: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Bedrooms & Bathrooms */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    placeholder="Min bedrooms"
                    min="0"
                    value={filters.bedrooms}
                    onChange={(e) => updateFilters({ bedrooms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    placeholder="Min bathrooms"
                    min="0"
                    value={filters.bathrooms}
                    onChange={(e) => updateFilters({ bathrooms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Property Age (for sale properties) */}
                {(filters.purpose === PropertyPurpose.SALE || !filters.purpose) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Property Age
                    </label>
                    <select
                      value={filters.propertyAge}
                      onChange={(e) => updateFilters({ propertyAge: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Any Age</option>
                      {getPropertyAgeOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Parking */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Parking Spaces
                  </label>
                  <input
                    type="number"
                    placeholder="Min parking"
                    min="0"
                    value={filters.parkingSpaces}
                    onChange={(e) => updateFilters({ parkingSpaces: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Additional Options */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.furnished === 'true'}
                    onChange={(e) => updateFilters({ furnished: e.target.checked ? 'true' : '' })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Furnished</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.instantBook === 'true'}
                    onChange={(e) => updateFilters({ instantBook: e.target.checked ? 'true' : '' })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Instant Book</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.featured === 'true'}
                    onChange={(e) => updateFilters({ featured: e.target.checked ? 'true' : '' })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Featured</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.verified === 'true'}
                    onChange={(e) => updateFilters({ verified: e.target.checked ? 'true' : '' })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Verified</span>
                </label>
              </div>

              <div className="mt-4 flex justify-between">
                <button
                  onClick={clearFilters}
                  className="text-gray-600 hover:text-gray-800 font-medium"
                >
                  Clear All Filters
                </button>
                <button
                  onClick={applyFilters}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Searching properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏠</div>
            <h2 className="text-xl font-semibold text-gray-600">No properties found</h2>
            <p className="text-gray-500 mt-2">Try adjusting your search filters</p>
            <button
              onClick={clearFilters}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex justify-between items-center">
              <p className="text-gray-600">
                Found <span className="font-semibold">{properties.length}</span> properties
                {Object.values(filters).some(value => value) && ' matching your criteria'}
              </p>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <select className="text-sm border border-gray-300 rounded px-2 py-1">
                  <option>Newest First</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Highest Rated</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}