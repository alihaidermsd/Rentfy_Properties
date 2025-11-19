import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { PropertyPurpose, PropertyType } from '@prisma/client'
import { PropertyCard } from '@/properties/PropertyCard'
import { PropertyWithRelations } from '@/app/api/properties/helpers'


async function getProperty(id: string): Promise<PropertyWithRelations & {
  averageRating?: number | null
  reviewCount?: number
  categoryRatings?: any
}> {
  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/properties/${id}`, {
    next: { revalidate: 60 } // Cache for 1 minute
  })

  if (!res.ok) {
    if (res.status === 404) notFound()
    throw new Error('Failed to fetch property')
  }

  const data = await res.json()
  return data.data
}

async function getSimilarProperties(property: PropertyWithRelations): Promise<PropertyWithRelations[]> {
  const params = new URLSearchParams({
    purpose: property.purpose,
    type: property.type,
    city: property.city,
    limit: '4'
  })

  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/properties?${params.toString()}`, {
    next: { revalidate: 60 }
  })

  if (!res.ok) {
    return []
  }

  const data = await res.json()
  // Filter out current property
  return data.data.filter((p: PropertyWithRelations) => p.id !== property.id).slice(0, 3)
}

function getPriceDisplay(property: PropertyWithRelations) {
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

const getPropertyTypeLabel = (type: PropertyType) => {
  const labels: Record<string, string> = {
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
    COMMERCIAL_SHOP: 'Commercial Shop',
    COMMERCIAL_OFFICE: 'Office',
    COMMERCIAL_BUILDING: 'Commercial Building',
    INDUSTRIAL: 'Industrial',
    WAREHOUSE: 'Warehouse',
    SHOWROOM: 'Showroom',
    RESIDENTIAL_PLOT: 'Residential Plot',
    COMMERCIAL_PLOT: 'Commercial Plot',
    INDUSTRIAL_PLOT: 'Industrial Plot',
    AGRICULTURAL_LAND: 'Agricultural Land',
    HOTEL: 'Hotel',
    RESORT: 'Resort',
    HOSTEL: 'Hostel',
    SERVICED_APARTMENT: 'Serviced Apartment',
  }
  return labels[type] || type
}

export default async function PropertyPage(props: any) {
  const { params } = props
  const property = await getProperty(params.id)
  const similarProperties = await getSimilarProperties(property)

  const getListingTypeLabel = () => {
    switch (property.purpose) {
      case PropertyPurpose.SALE:
        return 'For Sale'
      case PropertyPurpose.RENT:
        return 'For Rent'
      case PropertyPurpose.RENT_AND_SALE:
        return 'For Rent & Sale'
      default:
        return 'Available'
    }
  }

  const getListingTypeColor = () => {
    switch (property.purpose) {
      case PropertyPurpose.SALE:
        return 'bg-green-600'
      case PropertyPurpose.RENT:
        return 'bg-blue-600'
      case PropertyPurpose.RENT_AND_SALE:
        return 'bg-purple-600'
      default:
        return 'bg-gray-600'
    }
  }

  const featuredImage = property.media.find(media => media.isFeatured) || property.media[0]
  const otherImages = property.media.filter(media => !media.isFeatured && media !== featuredImage)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-gray-700">Home</Link>
          <span>›</span>
          <Link href="/search" className="hover:text-gray-700">Properties</Link>
          <span>›</span>
          <span className="text-gray-900">{property.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
              <div className="relative h-96 bg-gray-200">
                {featuredImage ? (
                  <Image
                    src={featuredImage.url}
                    alt={property.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span className="text-2xl">No Image Available</span>
                  </div>
                )}
                
                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col space-y-2">
                  <span className={`px-3 py-1 text-sm rounded-full text-white ${getListingTypeColor()}`}>
                    {getListingTypeLabel()}
                  </span>
                  {property.isFeatured && (
                    <span className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-full">
                      ⭐ Featured
                    </span>
                  )}
                  {property.isVerified && (
                    <span className="px-3 py-1 bg-green-500 text-white text-sm rounded-full">
                      ✓ Verified
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnail Images */}
              {otherImages.length > 0 && (
                <div className="p-4 border-t border-gray-200">
                  <div className="grid grid-cols-4 gap-2">
                    {otherImages.slice(0, 4).map((image, index) => (
                      <div key={image.id} className="relative h-20 bg-gray-200 rounded overflow-hidden">
                        <Image
                          src={image.url}
                          alt={`${property.title} - Image ${index + 2}`}
                          fill
                          className="object-cover hover:opacity-80 cursor-pointer"
                        />
                      </div>
                    ))}
                    {property.media.length > 5 && (
                      <div className="relative h-20 bg-gray-800 rounded overflow-hidden flex items-center justify-center">
                        <span className="text-white font-semibold">
                          +{property.media.length - 5} more
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {property.title}
                  </h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <span>📍 {property.city}, {property.country}</span>
                    {property.neighborhood && (
                      <span>• {property.neighborhood}</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-600">
                    {getPriceDisplay(property)}
                  </div>
                  {property.purpose === PropertyPurpose.RENT && property.instantBook && (
                    <div className="text-sm text-blue-600 font-semibold mt-1">
                      ⚡ Instant Book Available
                    </div>
                  )}
                </div>
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-gray-200 mb-6">
                {property.bedrooms && (
                  <div className="text-center">
                    <div className="text-2xl">🛏️</div>
                    <div className="font-semibold">{property.bedrooms}</div>
                    <div className="text-sm text-gray-500">Bedrooms</div>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="text-center">
                    <div className="text-2xl">🚿</div>
                    <div className="font-semibold">{property.bathrooms}</div>
                    <div className="text-sm text-gray-500">Bathrooms</div>
                  </div>
                )}
                {property.area && (
                  <div className="text-center">
                    <div className="text-2xl">📐</div>
                    <div className="font-semibold">{property.area} {property.areaUnit}</div>
                    <div className="text-sm text-gray-500">Area</div>
                  </div>
                )}
                {property.parkingSpaces && property.parkingSpaces > 0 && (
                  <div className="text-center">
                    <div className="text-2xl">🚗</div>
                    <div className="font-semibold">{property.parkingSpaces}</div>
                    <div className="text-sm text-gray-500">Parking</div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Description</h2>
                <p className="text-gray-700 leading-relaxed">
                  {property.description || 'No description available.'}
                </p>
              </div>

              {/* Property Highlights */}
              {property.highlights && property.highlights.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-3">Property Highlights</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {property.highlights.map((highlight, index) => (
                      <div key={index} className="flex items-center">
                        <span className="text-green-500 mr-2">✓</span>
                        <span className="text-gray-700">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detailed Specifications */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Property Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Property Type</span>
                      <span className="font-semibold">{getPropertyTypeLabel(property.type)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Listing Type</span>
                      <span className="font-semibold">{getListingTypeLabel()}</span>
                    </div>
                    {property.propertyAge && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Property Age</span>
                        <span className="font-semibold">{property.propertyAge.replace('_', ' ')}</span>
                      </div>
                    )}
                    {property.yearBuilt && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Year Built</span>
                        <span className="font-semibold">{property.yearBuilt}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {property.floorNumber && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Floor Number</span>
                        <span className="font-semibold">{property.floorNumber}</span>
                      </div>
                    )}
                    {property.totalFloors && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Floors</span>
                        <span className="font-semibold">{property.totalFloors}</span>
                      </div>
                    )}
                    {property.facing && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Facing</span>
                        <span className="font-semibold">{property.facing}</span>
                      </div>
                    )}
                    {property.isFurnished !== null && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Furnishing</span>
                        <span className="font-semibold">
                          {property.isFurnished ? 'Furnished' : 'Unfurnished'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* For Rental Properties */}
              {property.purpose === PropertyPurpose.RENT && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-3">Rental Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {property.maxGuests && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Max Guests</span>
                        <span className="font-semibold">{property.maxGuests}</span>
                      </div>
                    )}
                    {property.minStay && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Minimum Stay</span>
                        <span className="font-semibold">{property.minStay} nights</span>
                      </div>
                    )}
                    {property.checkInTime && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Check-in Time</span>
                        <span className="font-semibold">{property.checkInTime}</span>
                      </div>
                    )}
                    {property.checkOutTime && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Check-out Time</span>
                        <span className="font-semibold">{property.checkOutTime}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Amenities & Facilities */}
              {(property.amenities.length > 0 || property.facilities.length > 0) && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-3">Amenities & Facilities</h2>
                  
                  {property.amenities.length > 0 && (
                    <div className="mb-4">
                      <h3 className="font-semibold mb-2 text-gray-700">Amenities</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {property.amenities.map((a) => (
                          <div key={a.id} className="flex items-center">
                            <span className="text-blue-500 mr-2">•</span>
                            <span className="text-gray-700">{(a as any).amenity?.name ?? a.amenityId}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {property.facilities.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-700">Facilities</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {property.facilities.map((f) => (
                          <div key={f.id} className="flex items-center">
                            <span className="text-green-500 mr-2">•</span>
                            <span className="text-gray-700">{(f as any).facility?.name ?? f.facilityId}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Reviews */}
              {property.reviews && property.reviews.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-3">
                    Reviews ({property.reviews.length})
                  </h2>
                  <div className="space-y-4">
                    {property.reviews.slice(0, 5).map((review) => {
                      const reviewerName = (review as any).user?.name || (review as any).guest?.name || 'Anonymous'
                      const initial = reviewerName?.charAt(0).toUpperCase() || 'U'
                      return (
                        <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center mb-2">
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                              <span className="text-sm font-semibold">
                                {initial}
                              </span>
                            </div>
                            <div>
                              <div className="font-semibold">{reviewerName}</div>
                              <div className="flex items-center text-sm text-gray-500">
                                <span className="text-yellow-500">⭐</span>
                                <span className="ml-1">{review.overallRating}</span>
                                <span className="mx-2">•</span>
                                <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          {review.comment && (
                            <p className="text-gray-700 mt-2">{review.comment}</p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Contact Card */}
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-3">
                  {property.host.avatar ? (
                    <Image
                      src={property.host.avatar}
                      alt={property.host.name}
                      width={64}
                      height={64}
                      className="rounded-full"
                    />
                  ) : (
                    <span className="text-xl font-semibold text-gray-600">
                      {property.host.name?.charAt(0).toUpperCase() || 'H'}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-lg">{property.host.name}</h3>
                {property.host.isAgent && (
                  <div className="text-purple-600 text-sm font-medium mt-1">
                    👨‍💼 Real Estate Agent
                  </div>
                )}
                {property.host.agencyName && (
                  <div className="text-gray-600 text-sm mt-1">
                    {property.host.agencyName}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  📞 Contact {property.host.isAgent ? 'Agent' : 'Host'}
                </button>
                
                {property.purpose === PropertyPurpose.RENT && (
                  <button className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors">
                    📅 Book Now
                  </button>
                )}
                
                {property.purpose === PropertyPurpose.SALE && (
                  <button className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors">
                    💰 Schedule Visit
                  </button>
                )}

                <button className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                  ❤️ Save to Favorites
                </button>
              </div>

              {/* Quick Info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-semibold mb-3">Property Quick Info</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Property ID</span>
                    <span className="font-mono">{property.id.slice(0, 8)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Listed</span>
                    <span>{new Date(property.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className="font-semibold text-green-600">Available</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Location Map Placeholder */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h3 className="font-semibold mb-3">Location</h3>
              <div className="bg-gray-200 h-48 rounded-lg flex items-center justify-center text-gray-500">
                🗺️ Map View
              </div>
              <p className="text-sm text-gray-600 mt-2 text-center">
                {property.address}, {property.city}, {property.country}
              </p>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Similar Properties</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarProperties.map((similarProperty) => (
                <PropertyCard
                  key={similarProperty.id}
                  property={similarProperty}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export async function generateMetadata(props: any) {
  const { params } = props
  const property = await getProperty(params.id)

  return {
    title: `${property.title} - ${getPriceDisplay(property)} | Rentfy`,
    description: property.description?.substring(0, 160) || `Find this ${getPropertyTypeLabel(property.type).toLowerCase()} for ${property.purpose.toLowerCase()} in ${property.city}, ${property.country}.`,
    openGraph: {
      title: property.title,
      description: property.description?.substring(0, 160),
      images: property.media.length > 0 ? [property.media[0].url] : [],
    },
  }
}

// Generate static paths for popular properties (optional)
export async function generateStaticParams() {
  // You can pre-generate pages for popular properties
  // For now, we'll rely on dynamic rendering
  return []
}