const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkAPIResponse() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    // Simulate the API query
    const result = await client.query(`
      SELECT
        s.id, s.code, s.type, s.status, s.origin, s.destination,
        s."cariId", s."departureDate", s."arrivalDate", s."createdAt", s."updatedAt",
        s.notes, s.priority, s."urgencyLevel", s."arrivalWarehouseId", s."paymentType",
        s."invoiceNumber", s."invoiceTitle", s."taxNumber", s."taxOffice", s."shippingCost",
        s."supplierWeighbridge", s."naturasWeighbridge", s."truckPlate", s."trailerPlate",
        s."driverFullName", s."driverIdNumber", s."driverPhone", s.documents, s.cost, s.volume,
        c.name as "cariName",
        json_build_object('id', c.id, 'name', c.name, 'code', c.code) as cari,
        (
          SELECT COALESCE(SUM(si.quantity), 0)
          FROM shipment_items si
          WHERE si."shipmentId" = s.id
        ) as "totalQuantity",
        COALESCE(s.weight, (
          SELECT COALESCE(SUM(si.quantity), 0)
          FROM shipment_items si
          WHERE si."shipmentId" = s.id
        )) as weight
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      ORDER BY s."createdAt" DESC
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
      console.log('No shipments found');
      return;
    }
    
    const shipment = result.rows[0];
    console.log('\n📦 API Response for:', shipment.code);
    console.log('shipment.weight:', shipment.weight);
    console.log('shipment.totalQuantity:', shipment.totalQuantity);
    console.log('\n🔍 If frontend shows 48000:');
    console.log('- Check if weight is being calculated from totalQuantity somewhere');
    console.log('- Check if there\'s duplicate calculation');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkAPIResponse();
