const { Client } = require('pg');

async function testVehicleListAPI() {
  const client = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    // Simulate the API query
    const query = `
      SELECT 
        d.*,
        lc.name as company_name,
        lc.code as company_code,
        COUNT(DISTINCT s.id) as total_trips
      FROM logistics_drivers d
      LEFT JOIN logistics_companies lc ON d.logistics_company_id = lc.id
      LEFT JOIN shipments s ON d.id::text = s."logisticDriverId"
      WHERE 1=1
      GROUP BY d.id, lc.name, lc.code 
      ORDER BY d.full_name ASC
      LIMIT 10
    `;
    
    const result = await client.query(query);
    
    console.log('\n=== API Query Result ===');
    console.log(`Found ${result.rows.length} drivers`);
    
    // Transform to camelCase (as the fixed API does)
    const transformed = result.rows.map(row => ({
      id: row.id,
      logisticsCompanyId: row.logistics_company_id,
      fullName: row.full_name,
      idNumber: row.id_number,
      phone: row.phone,
      phoneSecondary: row.phone_secondary,
      email: row.email,
      address: row.address,
      licenseNumber: row.license_number,
      licenseType: row.license_type,
      licenseExpiryDate: row.license_expiry_date,
      srcNumber: row.src_number,
      srcExpiryDate: row.src_expiry_date,
      truckPlate: row.truck_plate,
      trailerPlate: row.trailer_plate,
      notes: row.notes,
      isActive: row.is_active,
      companyName: row.company_name,
      companyCode: row.company_code,
      totalTrips: parseInt(row.total_trips) || 0,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
    
    console.log('\n=== Transformed Data (first 3) ===');
    console.log(JSON.stringify(transformed.slice(0, 3), null, 2));
    
    // Check for drivers with truck plates
    const withTrucks = transformed.filter(d => d.truckPlate);
    console.log(`\n=== Drivers with truck plates: ${withTrucks.length} ===`);
    withTrucks.forEach(d => {
      console.log(`- ${d.fullName}: ${d.truckPlate}${d.trailerPlate ? ' + ' + d.trailerPlate : ''}`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

testVehicleListAPI();
