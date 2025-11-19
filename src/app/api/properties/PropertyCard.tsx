'use client'

import Link from 'next/link'
import Image from 'next/image'
import { PropertyPurpose, PropertyType } from '@prisma/client'

interface PropertyCardProps {
  property: {
    id: string
    title: string
    description?: string | null
    type: PropertyType
    purpose: PropertyPurpose
    pricePerNight?: number | null
    rentPrice?: number | null
    salePrice?: number | null
    area?: number | null
    city: string
    state?: string | null
    country: string
    bedrooms?: number | null
    bathrooms?: number | null
    maxGuests?: number | null
    media: Array<{ url: string; type: string; isFeatured: boolean }>
    reviews: Array<{ overallRating: number }>
    averageRating?: number
    reviewCount?: number
    isFeatured?: boolean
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
      // Show both prices if available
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
      APARTMENT: 'Apartment',
      VILLA: 'Villa',
      HOUSE: 'House',
      ROOM: 'Room',
      HOTEL: 'Hotel',
      LAND: 'Land',
      COMMERCIAL: 'Commercial',
      OFFICE: 'Office',
      WAREHOUSE: 'Warehouse',
      SHOP: 'Shop',
      BUILDING: 'Building',
      PLOT: 'Plot',
      FARM_HOUSE: 'Farm House',
      PENTHOUSE: 'Penthouse',
      STUDIO: 'Studio',
      CONDO: 'Condo',
      TOWNHOUSE: 'Townhouse',
      OTHER: 'Other'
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
    const featured = property.media.find(media => media.isFeatured)
    return featured || property.media[0]
  }

  const getLocationText = () => {
    const locationParts = [property.city]
    if (property.state) locationParts.push(property.state)
    locationParts.push(property.country)
    return locationParts.join(', ')
  }

  const getRatingInfo = () => {
    const rating = property.averageRating || 
      (property.reviews.length > 0 
        ? property.reviews.reduce((sum, review) => sum + review.overallRating, 0) / property.reviews.length 
        : 0)
    
    return {
      rating: Math.round(rating * 10) / 10,
      count: property.reviewCount || property.reviews.length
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
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-200">
      <div className="relative h-48 bg-gray-200">
        {featuredImage ? (
          <Image
            src={featuredImage.url}
            alt={property.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
        
        <div className="absolute top-2 left-2 flex flex-col space-y-1">
          <span className="px-2 py-1 bg-black bg-opacity-70 text-white text-xs rounded">
            {getPropertyTypeLabel(property.type)}
          </span>
          <span className={`px-2 py-1 text-xs rounded ${getListingTypeColor()}`}>
            {getListingTypeLabel()}
          </span>
          {property.isFeatured && (
            <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-gray-900 line-clamp-1 flex-1">
            {property.title}
          </h3>
          <span className={`text-lg font-bold ml-2 ${getPriceColor()}`}>
            {getPriceDisplay()}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-2">
          {getLocationText()}
        </p>

        {property.description && (
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">
            {property.description}
          </p>
        )}

        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center space-x-4">
            {property.bedrooms && <span>{property.bedrooms} bed</span>}
            {property.bathrooms && <span>{property.bathrooms} bath</span>}
            
            {/* Show appropriate details based on property purpose */}
            {shouldShowGuests() && property.maxGuests && (
              <span>{property.maxGuests} guests</span>
            )}
            {shouldShowArea() && property.area && (
              <span>{property.area} sq ft</span>
            )}
          </div>

          {ratingInfo.count > 0 && (
            <div className="flex items-center">
              <span className="text-yellow-500">⭐</span>
              <span className="ml-1 font-medium">{ratingInfo.rating}</span>
              <span className="ml-1 text-gray-500">({ratingInfo.count})</span>
            </div>
          )}
        </div>

        {showActions && (
          <div className="mt-4 flex space-x-2">
            <button
              onClick={() => onEdit?.(property.id)}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete?.(property.id)}
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}