import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  PropertyPurpose,
  PropertyType,
  PropertyStatus,
} from '@prisma/client'
import {
  PROPERTY_ORDER_BY,
  PROPERTY_RELATIONS,
  withReviewStats,
} from './helpers'

const DEFAULT_LIMIT = 12
const MAX_LIMIT = 50

// POST - Create a new property
export async function POST(request: NextRequest) {
  try {
    let body;
    
    try {
      body = await request.json()
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    // Required fields validation
    const requiredFields = ['title', 'type', 'purpose', 'address', 'city', 'country']
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      )
    }

    // Validate property type and purpose
    const validTypes = Object.values(PropertyType)
    const validPurposes = Object.values(PropertyPurpose)
    
    if (!validTypes.includes(body.type)) {
      return NextResponse.json(
        { error: `Invalid property type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      )
    }

    if (!validPurposes.includes(body.purpose)) {
      return NextResponse.json(
        { error: `Invalid property purpose. Must be one of: ${validPurposes.join(', ')}` },
        { status: 400 }
      )
    }

    // Build create data with safe defaults - REMOVE ownerId or make it optional
    const data: any = {
      title: body.title,
      description: body.description || null,
      type: body.type,
      purpose: body.purpose,
      pricePerNight: body.pricePerNight ? Number(body.pricePerNight) : null,
      rentPrice: body.rentPrice ? Number(body.rentPrice) : null,
      salePrice: body.salePrice ? Number(body.salePrice) : null,
      address: body.address,
      city: body.city,
      state: body.state || null,
      country: body.country,
      neighborhood: body.neighborhood || null,
      latitude: body.latitude ? Number(body.latitude) : null,
      longitude: body.longitude ? Number(body.longitude) : null,
      area: body.area ? Number(body.area) : null,
      areaUnit: body.areaUnit || 'SQFT',
      bedrooms: body.bedrooms ? Number(body.bedrooms) : null,
      bathrooms: body.bathrooms ? Number(body.bathrooms) : null,
      maxGuests: body.maxGuests ? Number(body.maxGuests) : null,
      yearBuilt: body.yearBuilt ? Number(body.yearBuilt) : null,
      plotArea: body.plotArea ? Number(body.plotArea) : null,
      isFurnished: Boolean(body.isFurnished || false),
      ownershipType: body.ownershipType || 'FREEHOLD',
      possessionDate: body.possessionDate ? new Date(body.possessionDate) : null,
      propertyAge: body.propertyAge ? Number(body.propertyAge) : null,
      floorNumber: body.floorNumber ? Number(body.floorNumber) : null,
      totalFloors: body.totalFloors ? Number(body.totalFloors) : null,
      facing: body.facing || null,
      maintenanceFee: body.maintenanceFee ? Number(body.maintenanceFee) : null,
      parkingSpaces: body.parkingSpaces ? Number(body.parkingSpaces) : 0,
      instantBook: Boolean(body.instantBook || false),
      checkInTime: body.checkInTime || '14:00',
      checkOutTime: body.checkOutTime || '11:00',
      minStay: body.minStay ? Number(body.minStay) : 1,
      maxStay: body.maxStay ? Number(body.maxStay) : 30,
      highlights: body.highlights || [],
      policies: body.policies || [],
      status: 'ACTIVE',
      isDeleted: false,
    }

    // Only add ownerId if it exists in your schema AND you have a valid value
    // Option 1: If you have authentication, get from session
    // Option 2: If ownerId is required, make it a required field in the request
    if (body.ownerId) {
      data.ownerId = body.ownerId
    }
    // Option 3: If ownerId is optional in your schema, remove it completely

    const newProperty = await prisma.property.create({
      data,
      include: PROPERTY_RELATIONS,
    })

    return NextResponse.json(
      { 
        success: true,
        message: 'Property created successfully',
        data: withReviewStats([newProperty])[0] 
      },
      { status: 201 }
    )

  } catch (error: any) {
    console.error('Create property error:', error)
    
    // Handle Prisma unique constraint errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Property with similar details already exists' },
        { status: 409 }
      )
    }

    // Handle foreign key constraint errors (if ownerId doesn't exist)
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Invalid owner reference' },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to create property', 
        details: process.env.NODE_ENV === 'development' ? error.message : undefined 
      },
      { status: 500 }
    )
  }
}

// GET - Enhanced search with all filters (your existing code remains the same)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || String(DEFAULT_LIMIT))
    const skip = (page - 1) * limit

    if (page < 1 || limit < 1 || limit > MAX_LIMIT) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters' },
        { status: 400 },
      )
    }

    const where: any = {
      isDeleted: false,
      status: 'ACTIVE',
    }

    // ===== PURPOSE FILTER =====
    const purposeParam = searchParams.get('purpose')
    if (purposeParam && Object.values(PropertyPurpose).includes(purposeParam as PropertyPurpose)) {
      where.purpose = purposeParam as PropertyPurpose
    }

    // ===== PROPERTY TYPE FILTER =====
    const typeParam = searchParams.get('type')
    if (typeParam && Object.values(PropertyType).includes(typeParam as PropertyType)) {
      where.type = typeParam as PropertyType
    }

    // ===== LOCATION FILTERS =====
    const city = searchParams.get('city')
    if (city) {
      where.city = {
        contains: city.trim(),
        mode: 'insensitive',
      }
    }

    const state = searchParams.get('state')
    if (state) {
      where.state = {
        contains: state.trim(),
        mode: 'insensitive',
      }
    }

    const country = searchParams.get('country')
    if (country) {
      where.country = {
        contains: country.trim(),
        mode: 'insensitive',
      }
    }

    const neighborhood = searchParams.get('neighborhood')
    if (neighborhood) {
      where.neighborhood = {
        contains: neighborhood.trim(),
        mode: 'insensitive',
      }
    }

    // ===== FEATURE FILTERS =====
    const featured = searchParams.get('featured')
    if (featured === 'true') {
      where.isFeatured = true
    }

    const verified = searchParams.get('verified')
    if (verified === 'true') {
      where.isVerified = true
    }

    const instantBook = searchParams.get('instantBook')
    if (instantBook === 'true') {
      where.instantBook = true
    }

    // ===== PROPERTY SPECIFICATIONS =====
    const bedroomsParam = searchParams.get('bedrooms')
    if (bedroomsParam) {
      const bedrooms = Number.parseInt(bedroomsParam, 10)
      if (!Number.isNaN(bedrooms) && bedrooms >= 0) {
        where.bedrooms = { gte: bedrooms }
      }
    }

    const bathroomsParam = searchParams.get('bathrooms')
    if (bathroomsParam) {
      const bathrooms = Number.parseInt(bathroomsParam, 10)
      if (!Number.isNaN(bathrooms) && bathrooms >= 0) {
        where.bathrooms = { gte: bathrooms }
      }
    }

    const guestsParam = searchParams.get('maxGuests')
    if (guestsParam) {
      const guests = Number.parseInt(guestsParam, 10)
      if (!Number.isNaN(guests) && guests >= 1) {
        where.maxGuests = { gte: guests }
      }
    }

    const parkingParam = searchParams.get('parkingSpaces')
    if (parkingParam) {
      const parking = Number.parseInt(parkingParam, 10)
      if (!Number.isNaN(parking) && parking >= 0) {
        where.parkingSpaces = { gte: parking }
      }
    }

    // ===== AREA FILTERS =====
    const minAreaParam = searchParams.get('minArea')
    const maxAreaParam = searchParams.get('maxArea')

    if (minAreaParam || maxAreaParam) {
      const areaFilter: any = {}

      if (minAreaParam) {
        const minArea = Number.parseFloat(minAreaParam)
        if (!Number.isNaN(minArea) && minArea >= 0) {
          areaFilter.gte = minArea
        }
      }

      if (maxAreaParam) {
        const maxArea = Number.parseFloat(maxAreaParam)
        if (!Number.isNaN(maxArea) && maxArea > 0) {
          areaFilter.lte = maxArea
        }
      }

      where.area = areaFilter
    }

    // ===== PRICE FILTERS (DYNAMIC BASED ON PURPOSE) =====
    const minPriceParam = searchParams.get('minPrice')
    const maxPriceParam = searchParams.get('maxPrice')

    if (minPriceParam || maxPriceParam) {
      const priceRange: any = {}

      if (minPriceParam) {
        const minPrice = Number.parseFloat(minPriceParam)
        if (!Number.isNaN(minPrice) && minPrice >= 0) {
          priceRange.gte = minPrice
        }
      }

      if (maxPriceParam) {
        const maxPrice = Number.parseFloat(maxPriceParam)
        if (!Number.isNaN(maxPrice) && maxPrice > 0) {
          priceRange.lte = maxPrice
        }
      }

      // Dynamic price filtering based on property purpose
      if (where.purpose === PropertyPurpose.SALE) {
        where.salePrice = priceRange
      } else if (where.purpose === PropertyPurpose.RENT) {
        where.OR = [
          { rentPrice: priceRange },
          { pricePerNight: priceRange },
        ]
      } else {
        // For RENT_AND_SALE or no purpose specified, search all price fields
        where.OR = [
          { salePrice: priceRange },
          { rentPrice: priceRange },
          { pricePerNight: priceRange },
        ]
      }
    }

    // ===== PROPERTY AGE FILTER =====
    const propertyAge = searchParams.get('propertyAge')
    if (propertyAge) {
      where.propertyAge = propertyAge
    }

    // ===== FURNISHING FILTER =====
    const furnished = searchParams.get('furnished')
    if (furnished === 'true') {
      where.isFurnished = true
    } else if (furnished === 'false') {
      where.isFurnished = false
    }

    // ===== FLOOR FILTER =====
    const floorNumber = searchParams.get('floorNumber')
    if (floorNumber) {
      const floor = Number.parseInt(floorNumber, 10)
      if (!Number.isNaN(floor) && floor >= 0) {
        where.floorNumber = floor
      }
    }

    const [properties, totalCount] = await Promise.all([
      prisma.property.findMany({
        where,
        include: PROPERTY_RELATIONS,
        orderBy: PROPERTY_ORDER_BY,
        skip,
        take: limit,
      }),
      prisma.property.count({ where }),
    ])

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      filters: {
        purpose: purposeParam,
        type: typeParam,
        city,
        bedrooms: bedroomsParam,
        minPrice: minPriceParam,
        maxPrice: maxPriceParam,
        minArea: minAreaParam,
        maxArea: maxAreaParam,
      },
      data: withReviewStats(properties),
    })
  } catch (error: any) {
    console.error('Get properties error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch properties' },
      { status: 500 },
    )
  }
}