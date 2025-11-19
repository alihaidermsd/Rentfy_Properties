import { db } from '@/lib/db'

export async function getPropertiesByHost(hostId: string) {
  return db.property.findMany({
    where: { ownerId: hostId },
    include: { owner: true }
  })
}

export async function getPropertyById(id: string) {
  return db.property.findUnique({
    where: { id },
    include: { owner: true, bookings: true }
  })
}

export default { getPropertiesByHost, getPropertyById }
