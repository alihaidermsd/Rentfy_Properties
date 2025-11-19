'use client'

import Link from 'next/link'
import Image from 'next/image'
import { PropertyPurpose, PropertyType } from '@prisma/client'
import { PropertyWithRelations } from '@/app/api/properties/helpers'

interface PropertyCardProps {
  property: PropertyWithRelations & {
    averageRating?: number | null
    reviewCount?: number
    categoryRatings?: any
  }
  showActions?: boolean
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}

export function PropertyCard({ property, showActions = false, onEdit, onDelete }: PropertyCardProps) {
  const getPriceDisplay = () => {
    if (property.purpose === PropertyPurpose.SALE) {
      return property.salePrice ? `$${property.salePrice.toLocaleString()}` : 'Price on request'
    } else if (property.purpose === PropertyPurpose.RENT) {
      if (property.rentPrice) {
        return `$${property.rentPrice}/month`
      } else if (property.pricePerNight) {
        return `$${property.pricePerNight}/night`
      } else {
        return 'Price on request'
      }
    } else if (property.purpose === PropertyPurpose.RENT_AND_SALE) {
      const prices = []
      if (property.salePrice) prices.push(`Buy: $${property.salePrice.toLocaleString()}`)
      if (property.rentPrice) prices.push(`Rent: $${property.rentPrice}/month`)
      if (property.pricePerNight) prices.push(`Rent: $${property.pricePerNight}/night`)
      return prices.join(' | ') || 'Price on request'
    }
    return 'Price on request'
  }

  const getListingTypeLabel = () => {
    switch (property.purpose) {
      case PropertyPurpose.SALE:
        return 'For Sale'
      case PropertyPurpose.RENT:
        return 'For Rent'
      case PropertyPurpose.RENT_AND_SALE:
        return 'Rent & Sale'
      default:
        return 'Available'
    }
  }

  const getListingTypeColor = () => {
    switch (property.purpose) {
      case PropertyPurpose.SALE:
        return 'bg-green-600 text-white'
      case PropertyPurpose.RENT:
        return 'bg-blue-600 text-white'
      case PropertyPurpose.RENT_AND_SALE:
        return 'bg-purple-600 text-white'
      default:
        return 'bg-gray-600 text-white'
    }
  }

  const getPropertyTypeLabel = (type: PropertyType) => {
    const labels: Record<string, string> = {
      // Residential
      APARTMENT: 'Apartment',
      VILLA: 'Villa',
      HOUSE: 'House',
      ROOM: 'Room',
      PENTHOUSE: 'Penthouse',
      STUDIO: 'Studio',
      CONDO: 'Condo',
      TOWNHOUSE: 'Townhouse',
      FARM_HOUSE: 'Farm House',
      GUEST_HOUSE: 'Guest House',
      // Commercial
      COMMERCIAL_SHOP: 'Commercial Shop',
      COMMERCIAL_OFFICE: 'Office',
      COMMERCIAL_BUILDING: 'Commercial Building',
      INDUSTRIAL: 'Industrial',
      WAREHOUSE: 'Warehouse',
      SHOWROOM: 'Showroom',
      // Land & Plots
      RESIDENTIAL_PLOT: 'Residential Plot',
      COMMERCIAL_PLOT: 'Commercial Plot',
      INDUSTRIAL_PLOT: 'Industrial Plot',
      AGRICULTURAL_LAND: 'Agricultural Land',
      // Special Purpose
      HOTEL: 'Hotel',
      RESORT: 'Resort',
      HOSTEL: 'Hostel',
      SERVICED_APARTMENT: 'Serviced Apartment',
    }
    return labels[type] || type
  }

  const getPriceColor = () => {
    switch (property.purpose) {
      case PropertyPurpose.SALE:
        return 'text-green-600'
      case PropertyPurpose.RENT:
        return 'text-blue-600'
      case PropertyPurpose.RENT_AND_SALE:
        return 'text-purple-600'
      default:
        return 'text-gray-600'
    }
  }

  const getFeaturedImage = () => {
    return property.media && property.media.length > 0 ? property.media[0] : null
  }

  const getLocationText = () => {
    const locationParts = [property.city]
    if (property.state) locationParts.push(property.state)
    locationParts.push(property.country)
    return locationParts.join(', ')
  }

  const getRatingInfo = () => {
    const rating = property.averageRating !== null && property.averageRating !== undefined 
      ? property.averageRating 
      : 0
    
    const count = property.reviewCount || 0

    return {
      rating: Math.round(rating * 10) / 10,
      count
    }
  }

  const shouldShowArea = () => {
    return property.purpose === PropertyPurpose.SALE || 
           property.purpose === PropertyPurpose.RENT_AND_SALE
  }

  const shouldShowGuests = () => {
    return property.purpose === PropertyPurpose.RENT
  }

  const ratingInfo = getRatingInfo()
  const featuredImage = getFeaturedImage()

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 group">
      <div className="relative h-48 bg-gray-200">
        {featuredImage ? (
          <Image
            src={featuredImage.url}
            alt={property.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span className="text-lg">No Image</span>
          </div>
        )}
        
        {/* Top Left Badges */}
        <div className="absolute top-2 left-2 flex flex-col space-y-1">
          <span className="px-2 py-1 bg-black bg-opacity-70 text-white text-xs rounded">
            {getPropertyTypeLabel(property.type)}
          </span>
          <span className={`px-2 py-1 text-xs rounded ${getListingTypeColor()}`}>
            {getListingTypeLabel()}
          </span>
          {property.isFeatured && (
            <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded">
              ⭐ Featured
            </span>
          )}
          {property.isVerified && (
            <span className="px-2 py-1 bg-green-500 text-white text-xs rounded">
              ✓ Verified
            </span>
          )}
          {property.instantBook && property.purpose === PropertyPurpose.RENT && (
            <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded">
              ⚡ Instant Book
            </span>
          )}
        </div>

        {/* Agent Badge - Top Right */}
        {property.agent && (
          <div className="absolute top-2 right-2">
            <span className="px-2 py-1 bg-purple-600 text-white text-xs rounded">
              👨‍💼 Agent
            </span>
          </div>
        )}

        {/* Favorite Button - Top Right */}
        {!showActions && (
          <button className="absolute top-2 right-2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-md transition-all duration-200">
            <svg className="w-4 h-4 text-gray-600 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        )}
      </div>

      <div className="p-4">
        {/* Title and Price */}
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-gray-900 line-clamp-1 flex-1 group-hover:text-blue-600 transition-colors">
            {property.title}
          </h3>
          <span className={`text-lg font-bold ml-2 ${getPriceColor()}`}>
            {getPriceDisplay()}
          </span>
        </div>

        {/* Location */}
        <p className="text-gray-600 text-sm mb-2">
          {getLocationText()}
          {property.neighborhood && (
            <span className="text-gray-500"> • {property.neighborhood}</span>
          )}
        </p>

        {/* Description */}
        {property.description && (
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">
            {property.description}
          </p>
        )}

        {/* Property Features */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
          <div className="flex items-center space-x-4">
            {property.bedrooms && (
              <div className="flex items-center space-x-1">
                <span>🛏️</span>
                <span>{property.bedrooms} bed</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center space-x-1">
                <span>🚿</span>
                <span>{property.bathrooms} bath</span>
              </div>
            )}
            
            {/* Show guests for rentals */}
            {shouldShowGuests() && property.maxGuests && (
              <div className="flex items-center space-x-1">
                <span>👥</span>
                <span>{property.maxGuests} guests</span>
              </div>
            )}
            
            {/* Show area for sale properties */}
            {shouldShowArea() && property.area && (
              <div className="flex items-center space-x-1">
                <span>📐</span>
                <span>{property.area} {property.areaUnit}</span>
              </div>
            )}
            
            {/* Show parking if available */}
            {property.parkingSpaces && property.parkingSpaces > 0 && (
              <div className="flex items-center space-x-1">
                <span>🚗</span>
                <span>{property.parkingSpaces}</span>
              </div>
            )}
          </div>

          {/* Rating */}
          {ratingInfo.count > 0 && (
            <div className="flex items-center">
              <span className="text-yellow-500">⭐</span>
              <span className="ml-1 font-medium">{ratingInfo.rating}</span>
              <span className="ml-1 text-gray-500">({ratingInfo.count})</span>
            </div>
          )}
        </div>

        {/* Additional Details for Sale Properties */}
        {(property.purpose === PropertyPurpose.SALE || property.purpose === PropertyPurpose.RENT_AND_SALE) && (
          <div className="flex items-center space-x-4 text-xs text-gray-500 mb-3">
            {property.propertyAge && (
              <div className="flex items-center space-x-1">
                <span>🏗️</span>
                <span>{property.propertyAge.replace('_', ' ')}</span>
              </div>
            )}
            {property.floorNumber && (
              <div className="flex items-center space-x-1">
                <span>🏢</span>
                <span>Floor {property.floorNumber}</span>
              </div>
            )}
            {property.isFurnished && (
              <div className="flex items-center space-x-1">
                <span>🛋️</span>
                <span>Furnished</span>
              </div>
            )}
          </div>
        )}

        {/* Host/Agent Info */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <div className="flex items-center space-x-2">
            {property.host.avatar ? (
              <Image
                src={property.host.avatar}
                alt={property.host.name}
                width={20}
                height={20}
                className="rounded-full"
              />
            ) : (
              <div className="w-5 h-5 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-gray-600">
                  {property.host.name?.charAt(0).toUpperCase() || 'H'}
                </span>
              </div>
            )}
            <span>{property.host.name}</span>
            {property.host.isAgent && (
              <span className="text-purple-600">• Agent</span>
            )}
          </div>
          <span>{new Date(property.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Action Buttons */}
        {showActions ? (
          <div className="mt-4 flex space-x-2">
            <button
              onClick={() => onEdit?.(property.id)}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Edit</span>
            </button>
            <button
              onClick={() => onDelete?.(property.id)}
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>Delete</span>
            </button>
          </div>
        ) : (
          <Link
            href={`/properties/${property.id}`}
            className="block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-center py-2 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-medium mt-2 group-hover:shadow-lg"
          >
            View Details
          </Link>
        )}
      </div>
    </div>
  )
}

// Optional: Skeleton loader for loading states
export function PropertyCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 animate-pulse">
      <div className="h-48 bg-gray-200"></div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-full mb-3"></div>
        <div className="flex justify-between items-center">
          <div className="flex space-x-4">
            <div className="h-4 bg-gray-200 rounded w-16"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
          <div className="h-4 bg-gray-200 rounded w-12"></div>
        </div>
        <div className="h-10 bg-gray-200 rounded mt-4"></div>
      </div>
    </div>
  )
}