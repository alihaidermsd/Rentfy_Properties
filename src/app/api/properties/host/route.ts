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
} from '../helpers'

// GET - Get host's properties with enhanced filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const hostId = searchParams.get('hostId')
    
    if (!hostId) {
      return NextResponse.json(
        { error: 'Host ID is required' },
        { status: 400 }
      )
    }

    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: any = {
      hostId,
      isDeleted: false,
    }

    // Status filter
    const status = searchParams.get('status')
    if (status && Object.values(PropertyStatus).includes(status as PropertyStatus)) {
      where.status = status as PropertyStatus
    }

    // Purpose filter
    const purposeParam = searchParams.get('purpose')
    if (purposeParam && Object.values(PropertyPurpose).includes(purposeParam as PropertyPurpose)) {
      where.purpose = purposeParam as PropertyPurpose
    }

    // Type filter
    const typeParam = searchParams.get('type')
    if (typeParam && Object.values(PropertyType).includes(typeParam as PropertyType)) {
      where.type = typeParam as PropertyType
    }

    // City filter
    const city = searchParams.get('city')
    if (city) {
      where.city = {
        contains: city.trim(),
        mode: 'insensitive',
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

    // Calculate stats for dashboard
    const stats = {
      total: totalCount,
      active: await prisma.property.count({ 
        where: { ...where, status: 'ACTIVE' } 
      }),
      draft: await prisma.property.count({ 
        where: { ...where, status: 'DRAFT' } 
      }),
      rented: await prisma.property.count({ 
        where: { ...where, status: 'RENTED' } 
      }),
      sold: await prisma.property.count({ 
        where: { ...where, status: 'SOLD' } 
      }),
    }

    return NextResponse.json({
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      stats,
      data: withReviewStats(properties),
    })

  } catch (error: any) {
    console.error('Get host properties error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch properties', details: error.message },
      { status: 500 }
    )
  }
}

// POST - Create property with enhanced fields
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      title,
      description,
      type,
      purpose = PropertyPurpose.RENT,
      // Pricing
      pricePerNight,
      rentPrice,
      salePrice,
      // Location
      address,
      city,
      state,
      country,
      neighborhood,
      latitude,
      longitude,
      // Specifications
      area,
      areaUnit = 'sqft',
      bedrooms,
      bathrooms,
      maxGuests,
      yearBuilt,
      plotArea,
      isFurnished = false,
      ownershipType,
      possessionDate,
      // Enhanced fields
      propertyAge,
      floorNumber,
      totalFloors,
      facing,
      maintenanceFee,
      parkingSpaces,
      // Booking settings
      instantBook = false,
      checkInTime = '14:00',
      checkOutTime = '11:00',
      minStay = 1,
      maxStay,
      // Additional
      highlights = [],
      policies = {},
      hostId,
    } = body

    // Validation
    const requiredFields = ['title', 'type', 'address', 'city', 'country', 'hostId']
    const missingFields = requiredFields.filter((field) => !body[field])

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          missingFields,
        },
        { status: 400 },
      )
    }

    if (!Object.values(PropertyType).includes(type)) {
      return NextResponse.json(
        { error: 'Invalid property type' },
        { status: 400 },
      )
    }

    if (!Object.values(PropertyPurpose).includes(purpose)) {
      return NextResponse.json(
        { error: 'Invalid property purpose' },
        { status: 400 },
      )
    }

    // Price validation based on purpose
    const requiresSalePrice = [PropertyPurpose.SALE, PropertyPurpose.RENT_AND_SALE].includes(purpose)
    const requiresRentPrice = [PropertyPurpose.RENT, PropertyPurpose.RENT_AND_SALE].includes(purpose)

    if (requiresSalePrice && (!salePrice || salePrice <= 0)) {
      return NextResponse.json(
        { error: 'Valid sale price is required for sale listings' },
        { status: 400 },
      )
    }

    if (requiresRentPrice && (!rentPrice || rentPrice <= 0) && (!pricePerNight || pricePerNight <= 0)) {
      return NextResponse.json(
        { error: 'Valid rent price or nightly price is required for rental listings' },
        { status: 400 },
      )
    }

    // Create property with all enhanced fields
    const property = await prisma.property.create({
      data: {
        title: title.trim(),
        description: description?.trim() || '',
        type,
        purpose,
        // Pricing
        pricePerNight: pricePerNight ? Number(pricePerNight) : null,
        rentPrice: rentPrice ? Number(rentPrice) : null,
        salePrice: salePrice ? Number(salePrice) : null,
        // Location
        address: address.trim(),
        city: city.trim(),
        state: state?.trim() || null,
        country: country.trim(),
        neighborhood: neighborhood?.trim() || null,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        // Specifications
        area: area ? Number(area) : null,
        areaUnit,
        bedrooms: bedrooms ? Number(bedrooms) : null,
        bathrooms: bathrooms ? Number(bathrooms) : null,
        maxGuests: maxGuests ? Number(maxGuests) : null,
        yearBuilt: yearBuilt ? Number(yearBuilt) : null,
        plotArea: plotArea ? Number(plotArea) : null,
        isFurnished,
        ownershipType: ownershipType?.trim() || null,
        possessionDate: possessionDate ? new Date(possessionDate) : null,
        // Enhanced fields
        propertyAge: propertyAge || null,
        floorNumber: floorNumber ? Number(floorNumber) : null,
        totalFloors: totalFloors ? Number(totalFloors) : null,
        facing: facing || null,
        maintenanceFee: maintenanceFee ? Number(maintenanceFee) : null,
        parkingSpaces: parkingSpaces ? Number(parkingSpaces) : null,
        // Booking settings
        instantBook,
        checkInTime,
        checkOutTime,
        minStay: minStay ? Number(minStay) : 1,
        maxStay: maxStay ? Number(maxStay) : null,
        // Additional
        highlights: Array.isArray(highlights) ? highlights : [],
        policies: policies || {},
        hostId,
        status: 'DRAFT',
      },
      include: PROPERTY_RELATIONS,
    })

    return NextResponse.json(withReviewStats([property])[0], { status: 201 })
  } catch (error: any) {
    console.error('Create property error:', error)
    return NextResponse.json(
      {
        error: 'Failed to create property',
        details: error.message,
      },
      { status: 500 },
    )
  }
}