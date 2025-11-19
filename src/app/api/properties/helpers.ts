import { Prisma } from '@prisma/client'

export const PROPERTY_RELATIONS: Prisma.PropertyInclude = {
  host: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      isAgent: true,
      agencyName: true,
    },
  },
  agent: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      agencyName: true,
      experienceYears: true,
    },
  },
  media: {
    orderBy: [
      { isFeatured: 'desc' },
      { order: 'asc' },
      { createdAt: 'desc' },
    ],
    take: 10,
  },
  amenities: {
    include: {
      amenity: true,
    },
  },
  facilities: {
    include: {
      facility: true,
    },
  },
  reviews: {
    select: {
      overallRating: true,
      ratingCleanliness: true,
      ratingComfort: true,
      ratingLocation: true,
      ratingValue: true,
      ratingAccuracy: true,
      ratingCommunication: true,
      comment: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          avatar: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 10,
  },
  availability: {
    where: {
      date: {
        gte: new Date()
      }
    },
    orderBy: {
      date: 'asc'
    },
    take: 30,
  },
}

export const PROPERTY_ORDER_BY: Prisma.PropertyOrderByWithRelationInput = {
  isFeatured: 'desc',
  createdAt: 'desc',
}

export type PropertyWithRelations = Prisma.PropertyGetPayload<{
  include: typeof PROPERTY_RELATIONS
}>

export function withReviewStats(properties: PropertyWithRelations[]) {
  return properties.map((property) => {
    const reviewCount = property.reviews?.length ?? 0
    const totalRating = property.reviews?.reduce((sum, review) => {
      return sum + (review.overallRating ?? 0)
    }, 0) ?? 0

    const averageRating = reviewCount > 0 ? totalRating / reviewCount : null

    // Calculate individual category averages
    const categoryRatings = {
      cleanliness: calculateCategoryAverage(property.reviews, 'ratingCleanliness'),
      comfort: calculateCategoryAverage(property.reviews, 'ratingComfort'),
      location: calculateCategoryAverage(property.reviews, 'ratingLocation'),
      value: calculateCategoryAverage(property.reviews, 'ratingValue'),
      accuracy: calculateCategoryAverage(property.reviews, 'ratingAccuracy'),
      communication: calculateCategoryAverage(property.reviews, 'ratingCommunication'),
    }

    return {
      ...property,
      reviewCount,
      averageRating: averageRating ? Math.round(averageRating * 10) / 10 : null,
      categoryRatings,
    }
  })
}

function calculateCategoryAverage(reviews: any[], category: string): number | null {
  const validRatings = reviews
    .map(review => review[category])
    .filter(rating => rating !== null && rating !== undefined)
  
  if (validRatings.length === 0) return null
  
  const average = validRatings.reduce((sum, rating) => sum + rating, 0) / validRatings.length
  return Math.round(average * 10) / 10
}
