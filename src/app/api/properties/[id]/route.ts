import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { PropertyStatus } from '@prisma/client'
import { PROPERTY_RELATIONS, withReviewStats } from '../helpers'

interface Params {
  params: {
    id: string
  }
}

// GET - Single property
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const property = await prisma.property.findUnique({
      where: {
        id: params.id,
        isDeleted: false,
      },
      include: PROPERTY_RELATIONS,
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 },
      )
    }

    return NextResponse.json({
      data: withReviewStats([property])[0],
    })

  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch property' },
      { status: 500 },
    )
  }
}

// PATCH - Update property
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const body = await request.json()
    
    // Your existing PATCH implementation
    // ... (keep your existing update logic)

  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to update property' },
      { status: 500 }
    )
  }
}

// DELETE - Soft delete property  
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    // Your existing DELETE implementation
    // ... (keep your existing delete logic)

  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to delete property' },
      { status: 500 }
    )
  }
}