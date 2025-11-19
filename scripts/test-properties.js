const fetch = global.fetch || require('node-fetch')
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function ensureTestUser() {
  const email = 'test+api@rentfy.local'
  let user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: 'API Test User',
        email,
        password: 'changeme',
      }
    })
    console.log('Created test user', user.id)
  } else {
    console.log('Found test user', user.id)
  }
  return user
}

async function run() {
  try {
    const base = process.env.BASE_URL || 'http://localhost:3000'
    const user = await ensureTestUser()

    console.log('\n1) GET /api/properties')
    let res = await fetch(`${base}/api/properties`)
    console.log('status', res.status)
    let json = await res.json()
    console.log('count:', json?.pagination?.totalCount)

    console.log('\n2) POST /api/properties/host (create)')
    const createBody = {
      title: 'API Created Property',
      description: 'Created by integration test',
      type: 'apartment',
      purpose: 'RENT',
      rentPrice: 100,
      address: '123 Test St',
      city: 'Testville',
      country: 'Testland',
      hostId: user.id
    }
    res = await fetch(`${base}/api/properties/host`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createBody)
    })
    console.log('status', res.status)
    json = await res.json()
    console.log('created id:', json?.id || json?.data?.id || json?.id)
    const createdId = json?.id || json?.data?.id || (json && json.id) || (json && json.data && json.data.id)

    if (!createdId) {
      console.error('Failed to determine created property id, response:', json)
      process.exit(1)
    }

    console.log('\n3) GET /api/properties/{id}')
    res = await fetch(`${base}/api/properties/${createdId}`)
    console.log('status', res.status)
    json = await res.json()
    console.log('property title:', json?.data?.title)

    console.log('\n4) PATCH /api/properties/{id} (update title)')
    res = await fetch(`${base}/api/properties/${createdId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'API Updated Title' })
    })
    console.log('status', res.status)
    json = await res.json()
    console.log('updated title:', json?.data?.title)

    console.log('\n5) DELETE /api/properties/{id} (soft-delete)')
    res = await fetch(`${base}/api/properties/${createdId}`, { method: 'DELETE' })
    console.log('status', res.status)
    try { json = await res.json(); console.log('delete response:', json) } catch (e) {}

    console.log('\n6) Verify soft-delete: GET /api/properties/{id} (should 404)')
    res = await fetch(`${base}/api/properties/${createdId}`)
    console.log('status', res.status)
    json = await res.text()
    console.log('body:', json)

    console.log('\nAll done.')
  } catch (e) {
    console.error('Test script error', e)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

run()
