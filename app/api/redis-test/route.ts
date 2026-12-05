
import { NextResponse } from 'next/server'
import { redis } from '@/lib/redis'

export async function GET() {
  try {
    await redis.set('fleetnova:test', 'Redis Connected Successfully')

    const result = await redis.get('fleetnova:test')

    return NextResponse.json({
      success: true,
      message: result,
    })
  } catch (error) {
    console.error('Redis test failed:', error)

    return NextResponse.json(
      { success: false, message: 'Redis connection failed' },
      { status: 500 }
    )
  }
}
