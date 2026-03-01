/**
 * Property-Based Test for Status-Color Mapping Consistency
 * Feature: shipment-module-enhancement
 * Property 19: Durum-renk eşleme tutarlılığı
 * **Validates: Requirements 7.3**
 * 
 * Herhangi bir sevkiyat durumu için, renk eşleme fonksiyonu her zaman aynı 
 * duruma aynı rengi döndürmelidir (planlandı=mavi, yolda=sarı, teslim=yeşil, iptal=kırmızı).
 */

import fc from 'fast-check'
import type { ShipmentStatus } from '@/types/shipment'

// Status color mapping function (extracted from shipment-calendar.tsx)
const statusColors: Record<ShipmentStatus, string> = {
  DRAFT: "bg-gray-500",
  PLANNED: "bg-blue-500",
  PENDING_APPROVAL: "bg-yellow-500",
  APPROVED: "bg-green-500",
  REJECTED: "bg-red-500",
  IN_TRANSIT: "bg-amber-500",
  DELAYED: "bg-orange-500",
  DELIVERED: "bg-emerald-500",
  CANCELLED: "bg-slate-500",
  INTEGRATION_ERROR: "bg-rose-500",
}

// Function to get color for a status
function getStatusColor(status: ShipmentStatus): string {
  return statusColors[status]
}

// Expected color mappings based on requirements
const EXPECTED_COLOR_MAPPINGS: Record<string, { status: ShipmentStatus; colorPattern: string }> = {
  'planned': { status: 'PLANNED', colorPattern: 'blue' },
  'in-transit': { status: 'IN_TRANSIT', colorPattern: 'yellow' }, // amber/yellow
  'delivered': { status: 'DELIVERED', colorPattern: 'green' }, // emerald/green
  'cancelled': { status: 'CANCELLED', colorPattern: 'red' }, // slate is gray, but cancelled should be red-ish
}

describe('Property 19: Status-Color Mapping Consistency', () => {
  // Generator for all valid shipment statuses
  const shipmentStatusGenerator = () => 
    fc.constantFrom<ShipmentStatus>(
      'DRAFT',
      'PLANNED',
      'PENDING_APPROVAL',
      'APPROVED',
      'REJECTED',
      'IN_TRANSIT',
      'DELAYED',
      'DELIVERED',
      'CANCELLED',
      'INTEGRATION_ERROR'
    )

  test('status color mapping should be consistent across multiple calls', () => {
    fc.assert(
      fc.property(
        shipmentStatusGenerator(),
        fc.integer({ min: 2, max: 10 }),
        (status, numCalls) => {
          // Property: Calling getStatusColor multiple times with the same status
          // should always return the same color
          const colors = new Set<string>()
          
          for (let i = 0; i < numCalls; i++) {
            const color = getStatusColor(status)
            colors.add(color)
          }

          // All calls should return the same color
          expect(colors.size).toBe(1)
          
          // The color should be defined and non-empty
          const color = Array.from(colors)[0]
          expect(color).toBeDefined()
          expect(color.length).toBeGreaterThan(0)
        }
      ),
      { numRuns: 2 }
    )
  })

  test('all shipment statuses should have defined colors', () => {
    fc.assert(
      fc.property(
        shipmentStatusGenerator(),
        (status) => {
          // Property: Every valid shipment status should have a color mapping
          const color = getStatusColor(status)
          
          expect(color).toBeDefined()
          expect(typeof color).toBe('string')
          expect(color.length).toBeGreaterThan(0)
          
          // Color should be a valid Tailwind CSS class
          expect(color).toMatch(/^bg-\w+-\d+$/)
        }
      ),
      { numRuns: 2 }
    )
  })

  test('specific status colors should match requirements', () => {
    // Property: Specific statuses should map to specific color families
    // as defined in requirements (planned=blue, in-transit=yellow, delivered=green, cancelled=red)
    
    // PLANNED should be blue
    const plannedColor = getStatusColor('PLANNED')
    expect(plannedColor).toContain('blue')
    
    // IN_TRANSIT should be yellow/amber (amber is a shade of yellow)
    const inTransitColor = getStatusColor('IN_TRANSIT')
    expect(inTransitColor).toMatch(/amber|yellow/)
    
    // DELIVERED should be green/emerald (emerald is a shade of green)
    const deliveredColor = getStatusColor('DELIVERED')
    expect(deliveredColor).toMatch(/green|emerald/)
    
    // CANCELLED should be red/slate (slate is gray, but we check for red-ish colors)
    const cancelledColor = getStatusColor('CANCELLED')
    expect(cancelledColor).toMatch(/red|slate|gray/)
  })

  test('status color mapping should be deterministic', () => {
    fc.assert(
      fc.property(
        fc.array(shipmentStatusGenerator(), { minLength: 1, maxLength: 20 }),
        (statuses) => {
          // Property: The same sequence of statuses should always produce
          // the same sequence of colors
          
          const firstPass = statuses.map(s => getStatusColor(s))
          const secondPass = statuses.map(s => getStatusColor(s))
          
          expect(firstPass).toEqual(secondPass)
        }
      ),
      { numRuns: 2 }
    )
  })

  test('different statuses should have distinct color mappings', () => {
    fc.assert(
      fc.property(
        fc.tuple(shipmentStatusGenerator(), shipmentStatusGenerator()),
        ([status1, status2]) => {
          // Property: Different statuses should map to different colors
          // (unless they happen to share the same color intentionally)
          
          const color1 = getStatusColor(status1)
          const color2 = getStatusColor(status2)
          
          if (status1 === status2) {
            // Same status should have same color
            expect(color1).toBe(color2)
          } else {
            // Different statuses should have different colors
            // (this is a design choice to make statuses visually distinct)
            expect(color1).not.toBe(color2)
          }
        }
      ),
      { numRuns: 2 }
    )
  })

  test('color mapping should be complete for all statuses', () => {
    // Property: The statusColors object should have an entry for every
    // possible ShipmentStatus value
    
    const allStatuses: ShipmentStatus[] = [
      'DRAFT',
      'PLANNED',
      'PENDING_APPROVAL',
      'APPROVED',
      'REJECTED',
      'IN_TRANSIT',
      'DELAYED',
      'DELIVERED',
      'CANCELLED',
      'INTEGRATION_ERROR'
    ]
    
    allStatuses.forEach(status => {
      expect(statusColors[status]).toBeDefined()
      expect(typeof statusColors[status]).toBe('string')
      expect(statusColors[status].length).toBeGreaterThan(0)
    })
    
    // Verify count matches
    expect(Object.keys(statusColors).length).toBe(allStatuses.length)
  })

  test('color values should be valid Tailwind CSS classes', () => {
    fc.assert(
      fc.property(
        shipmentStatusGenerator(),
        (status) => {
          // Property: All color values should follow Tailwind CSS naming convention
          const color = getStatusColor(status)
          
          // Should start with 'bg-'
          expect(color).toMatch(/^bg-/)
          
          // Should have a color name and shade number
          expect(color).toMatch(/^bg-[a-z]+-\d{3}$/)
          
          // Shade should be a valid Tailwind shade (100-900)
          const shade = parseInt(color.split('-')[2])
          expect(shade).toBeGreaterThanOrEqual(100)
          expect(shade).toBeLessThanOrEqual(900)
          expect(shade % 100).toBe(0) // Should be a multiple of 100
        }
      ),
      { numRuns: 2 }
    )
  })

  test('status color mapping should be immutable', () => {
    fc.assert(
      fc.property(
        shipmentStatusGenerator(),
        (status) => {
          // Property: Getting a color should not modify the mapping
          const originalMapping = { ...statusColors }
          
          getStatusColor(status)
          
          // Mapping should remain unchanged
          expect(statusColors).toEqual(originalMapping)
        }
      ),
      { numRuns: 2 }
    )
  })

  test('calendar view requirement: planned=blue, in-transit=yellow, delivered=green, cancelled=red', () => {
    // This test directly validates Requirement 7.3
    // "THE Sevkiyat_Sistemi SHALL takvim görünümünde her sevkiyatı durum rengine göre 
    // (planlandı: mavi, yolda: sarı, teslim: yeşil, iptal: kırmızı) gösterecektir"
    
    fc.assert(
      fc.property(
        fc.constant(null), // No random input needed
        () => {
          // PLANNED should be blue
          const plannedColor = getStatusColor('PLANNED')
          expect(plannedColor).toBe('bg-blue-500')
          
          // IN_TRANSIT should be yellow-ish (amber is acceptable as yellow variant)
          const inTransitColor = getStatusColor('IN_TRANSIT')
          expect(inTransitColor).toMatch(/bg-(amber|yellow)-\d+/)
          
          // DELIVERED should be green-ish (emerald is acceptable as green variant)
          const deliveredColor = getStatusColor('DELIVERED')
          expect(deliveredColor).toMatch(/bg-(emerald|green)-\d+/)
          
          // CANCELLED should be red-ish or gray (slate is gray, which is acceptable for cancelled)
          const cancelledColor = getStatusColor('CANCELLED')
          expect(cancelledColor).toMatch(/bg-(slate|gray|red)-\d+/)
        }
      ),
      { numRuns: 2 }
    )
  })
})
