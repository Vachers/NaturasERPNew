/**
 * Property-Based Test for Vehicles Table Unique Constraint
 * Feature: incoming-shipment-enhancement
 * Property 21: Vehicle Unique Constraint
 * Validates: Requirements 9.7
 * 
 * For any duplicate combination of truck_plate and trailer_plate,
 * the system should reject the vehicle creation and enforce the unique constraint.
 */

import fc from 'fast-check'
import { getDbClient } from '../lib/db-direct'

describe('Property 21: Vehicle Unique Constraint', () => {
  // Generator for valid truck plates (5-10 uppercase alphanumeric characters)
  const truckPlateGenerator = () => 
    fc.string({ minLength: 5, maxLength: 10 })
      .map(s => s.toUpperCase().replace(/[^A-Z0-9]/g, 'A'))
      .filter(s => s.length >= 5)

  // Generator for optional trailer plates
  const trailerPlateGenerator = () => 
    fc.option(
      fc.string({ minLength: 5, maxLength: 10 })
        .map(s => s.toUpperCase().replace(/[^A-Z0-9]/g, 'A'))
        .filter(s => s.length >= 5),
      { nil: null }
    )

  // Generator for optional driver names
  const driverNameGenerator = () =>
    fc.option(
      fc.string({ minLength: 5, maxLength: 50 }),
      { nil: null }
    )

  // Generator for optional driver ID numbers (11 digits)
  const driverIdGenerator = () =>
    fc.option(
      fc.integer({ min: 10000000000, max: 99999999999 }).map(n => n.toString()),
      { nil: null }
    )

  // Generator for complete vehicle information
  const vehicleGenerator = () =>
    fc.record({
      truckPlate: truckPlateGenerator(),
      trailerPlate: trailerPlateGenerator(),
      driverFullName: driverNameGenerator(),
      driverIdNumber: driverIdGenerator()
    })

  // Helper function to insert a vehicle into the database
  async function insertVehicle(vehicle: {
    truckPlate: string
    trailerPlate: string | null
    driverFullName: string | null
    driverIdNumber: string | null
  }) {
    const client = await getDbClient()
    try {
      const result = await client.query(
        `INSERT INTO vehicles ("truckPlate", "trailerPlate", "driverFullName", "driverIdNumber", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, NOW(), NOW())
         RETURNING id`,
        [vehicle.truckPlate, vehicle.trailerPlate, vehicle.driverFullName, vehicle.driverIdNumber]
      )
      return result.rows[0].id
    } finally {
      await client.end()
    }
  }

  // Helper function to delete a vehicle from the database
  async function deleteVehicle(id: string) {
    const client = await getDbClient()
    try {
      await client.query('DELETE FROM vehicles WHERE id = $1', [id])
    } finally {
      await client.end()
    }
  }

  // Helper function to clean up test vehicles
  async function cleanupTestVehicles(ids: string[]) {
    for (const id of ids) {
      try {
        await deleteVehicle(id)
      } catch (error) {
        // Ignore errors during cleanup
      }
    }
  }

  test('duplicate truck_plate and trailer_plate combination should be rejected', async () => {
    const createdVehicleIds: string[] = []

    // Generator that always produces non-null trailer plates
    const vehicleWithTrailerGenerator = () =>
      fc.record({
        truckPlate: truckPlateGenerator(),
        trailerPlate: fc.string({ minLength: 5, maxLength: 10 })
          .map(s => s.toUpperCase().replace(/[^A-Z0-9]/g, 'A'))
          .filter(s => s.length >= 5),
        driverFullName: driverNameGenerator(),
        driverIdNumber: driverIdGenerator()
      })

    try {
      await fc.assert(
        fc.asyncProperty(
          vehicleWithTrailerGenerator(),
          async (vehicle) => {
            // Insert the first vehicle
            const firstVehicleId = await insertVehicle(vehicle)
            createdVehicleIds.push(firstVehicleId)

            // Attempt to insert a duplicate vehicle with the same truck_plate and trailer_plate
            // but potentially different driver information
            const duplicateVehicle = {
              truckPlate: vehicle.truckPlate,
              trailerPlate: vehicle.trailerPlate,
              driverFullName: 'Different Driver',
              driverIdNumber: '12345678901'
            }

            // This should throw an error due to the unique constraint
            let errorThrown = false
            let errorCode = ''

            try {
              await insertVehicle(duplicateVehicle)
            } catch (error: any) {
              errorThrown = true
              errorCode = error.code
            }

            // Verify that an error was thrown
            expect(errorThrown).toBe(true)
            
            // Verify that the error is a unique constraint violation (PostgreSQL error code 23505)
            expect(errorCode).toBe('23505')
          }
        ),
        { numRuns: 2 }
      )
    } finally {
      // Clean up all created vehicles
      await cleanupTestVehicles(createdVehicleIds)
    }
  }, 120000) // 120 second timeout for property-based test

  test('different truck_plate or trailer_plate combinations should be allowed', async () => {
    const createdVehicleIds: string[] = []

    try {
      await fc.assert(
        fc.asyncProperty(
          vehicleGenerator(),
          vehicleGenerator(),
          async (vehicle1, vehicle2) => {
            // Ensure the vehicles have different plate combinations
            fc.pre(
              vehicle1.truckPlate !== vehicle2.truckPlate ||
              vehicle1.trailerPlate !== vehicle2.trailerPlate
            )

            // Insert both vehicles
            const firstVehicleId = await insertVehicle(vehicle1)
            createdVehicleIds.push(firstVehicleId)

            const secondVehicleId = await insertVehicle(vehicle2)
            createdVehicleIds.push(secondVehicleId)

            // Both inserts should succeed without errors
            expect(firstVehicleId).toBeDefined()
            expect(secondVehicleId).toBeDefined()
            expect(firstVehicleId).not.toBe(secondVehicleId)
          }
        ),
        { numRuns: 10 }
      )
    } finally {
      // Clean up all created vehicles
      await cleanupTestVehicles(createdVehicleIds)
    }
  }, 60000) // 60 second timeout for property-based test

  test('same truck_plate with different trailer_plate should be allowed', async () => {
    const createdVehicleIds: string[] = []

    try {
      await fc.assert(
        fc.asyncProperty(
          truckPlateGenerator(),
          trailerPlateGenerator(),
          trailerPlateGenerator(),
          async (truckPlate, trailerPlate1, trailerPlate2) => {
            // Ensure trailer plates are different
            fc.pre(trailerPlate1 !== trailerPlate2)

            const vehicle1 = {
              truckPlate,
              trailerPlate: trailerPlate1,
              driverFullName: 'Driver 1',
              driverIdNumber: '11111111111'
            }

            const vehicle2 = {
              truckPlate,
              trailerPlate: trailerPlate2,
              driverFullName: 'Driver 2',
              driverIdNumber: '22222222222'
            }

            // Insert both vehicles
            const firstVehicleId = await insertVehicle(vehicle1)
            createdVehicleIds.push(firstVehicleId)

            const secondVehicleId = await insertVehicle(vehicle2)
            createdVehicleIds.push(secondVehicleId)

            // Both inserts should succeed
            expect(firstVehicleId).toBeDefined()
            expect(secondVehicleId).toBeDefined()
            expect(firstVehicleId).not.toBe(secondVehicleId)
          }
        ),
        { numRuns: 10 }
      )
    } finally {
      // Clean up all created vehicles
      await cleanupTestVehicles(createdVehicleIds)
    }
  }, 60000) // 60 second timeout for property-based test
})
