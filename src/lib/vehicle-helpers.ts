import { Client } from 'pg'

/**
 * Vehicle information interface matching the vehicles table structure
 */
export interface VehicleInfo {
  truckPlate: string
  trailerPlate?: string | null
  driverFullName?: string | null
  driverIdNumber?: string | null
}

/**
 * Vehicle record from database
 */
export interface VehicleRecord {
  id: string
  truckPlate: string
  trailerPlate?: string | null
  driverFullName?: string | null
  driverIdNumber?: string | null
  createdAt: Date
  updatedAt: Date
}

/**
 * Find or create a vehicle record with deduplication logic.
 * 
 * This function implements the vehicle deduplication strategy:
 * 1. Check for existing vehicle by truck_plate and trailer_plate combination
 * 2. If found, reuse existing vehicle_id and update driver info if changed
 * 3. If not found, create new vehicle record
 * 
 * Requirements: 13.1, 13.2, 13.3, 13.4
 * 
 * @param client - PostgreSQL client (must be within a transaction)
 * @param vehicleInfo - Vehicle information to find or create
 * @returns The vehicle ID (existing or newly created)
 */
export async function findOrCreateVehicle(
  client: Client,
  vehicleInfo: VehicleInfo
): Promise<string> {
  // Normalize trailer plate to null if empty string
  const trailerPlate = vehicleInfo.trailerPlate || null
  
  // Check for existing vehicle by truck_plate and trailer_plate combination
  // Requirement 13.1: Check for existing vehicle by truck_plate and trailer_plate
  const existingVehicleQuery = `
    SELECT 
      id, 
      "driverFullName", 
      "driverIdNumber" 
    FROM vehicles 
    WHERE "truckPlate" = $1 
      AND (
        ("trailerPlate" = $2) 
        OR ($2 IS NULL AND "trailerPlate" IS NULL)
      )
  `
  
  const existingVehicle = await client.query(existingVehicleQuery, [
    vehicleInfo.truckPlate,
    trailerPlate
  ])
  
  if (existingVehicle.rows.length > 0) {
    // Requirement 13.2: Reuse existing vehicle_id if found
    const vehicle = existingVehicle.rows[0]
    
    // Requirement 13.4: Update driver information if plates match but driver details differ
    const driverChanged = 
      vehicleInfo.driverFullName !== vehicle.driverFullName ||
      vehicleInfo.driverIdNumber !== vehicle.driverIdNumber
    
    if (driverChanged && (vehicleInfo.driverFullName || vehicleInfo.driverIdNumber)) {
      await client.query(
        `UPDATE vehicles 
         SET "driverFullName" = $1, 
             "driverIdNumber" = $2, 
             "updatedAt" = NOW() 
         WHERE id = $3`,
        [
          vehicleInfo.driverFullName || vehicle.driverFullName,
          vehicleInfo.driverIdNumber || vehicle.driverIdNumber,
          vehicle.id
        ]
      )
    }
    
    return vehicle.id
  }
  
  // Requirement 13.3: Create new vehicle record if not found
  const newVehicleQuery = `
    INSERT INTO vehicles (
      "truckPlate", 
      "trailerPlate", 
      "driverFullName", 
      "driverIdNumber",
      "createdAt",
      "updatedAt"
    ) VALUES ($1, $2, $3, $4, NOW(), NOW())
    RETURNING id
  `
  
  const newVehicle = await client.query(newVehicleQuery, [
    vehicleInfo.truckPlate,
    trailerPlate,
    vehicleInfo.driverFullName || null,
    vehicleInfo.driverIdNumber || null
  ])
  
  return newVehicle.rows[0].id
}

/**
 * Get a vehicle record by ID
 * 
 * @param client - PostgreSQL client
 * @param vehicleId - Vehicle ID to retrieve
 * @returns Vehicle record or null if not found
 */
export async function getVehicleById(
  client: Client,
  vehicleId: string
): Promise<VehicleRecord | null> {
  const query = `
    SELECT 
      id,
      "truckPlate",
      "trailerPlate",
      "driverFullName",
      "driverIdNumber",
      "createdAt",
      "updatedAt"
    FROM vehicles
    WHERE id = $1
  `
  
  const result = await client.query(query, [vehicleId])
  
  if (result.rows.length === 0) {
    return null
  }
  
  return result.rows[0]
}
