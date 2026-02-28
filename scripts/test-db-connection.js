require('dotenv').config()
const { Client } = require('pg')

async function testConnection() {
  const connectionString = process.env.DATABASE_URL
  
  console.log('🔗 Veritabanı bağlantısı test ediliyor...')
  console.log('📍 Connection String:', connectionString ? connectionString.replace(/:[^:@]+@/, ':****@') : 'BULUNAMADI')
  
  if (!connectionString) {
    console.error('❌ DATABASE_URL environment variable bulunamadı!')
    process.exit(1)
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })

  try {
    await client.connect()
    console.log('✅ Veritabanına başarıyla bağlanıldı!')
    
    // Test query
    const result = await client.query('SELECT COUNT(*) as user_count FROM users')
    console.log('👥 Toplam kullanıcı sayısı:', result.rows[0].user_count)
    
    // Check if our new admin exists
    const adminCheck = await client.query(
      "SELECT email, name, role FROM users WHERE email = 'superadmin@naturasfeed.com'"
    )
    
    if (adminCheck.rows.length > 0) {
      console.log('✅ Super Admin kullanıcısı bulundu:', adminCheck.rows[0])
    } else {
      console.log('⚠️  Super Admin kullanıcısı bulunamadı')
    }
    
    await client.end()
    console.log('\n✅ Bağlantı testi başarılı!')
    
  } catch (error) {
    console.error('❌ Bağlantı hatası:', error.message)
    console.error(error)
    process.exit(1)
  }
}

testConnection()
