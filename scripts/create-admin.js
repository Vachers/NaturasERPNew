require('dotenv').config({ path: '.env.vercel' })
const { Client } = require('pg')
const bcrypt = require('bcryptjs')

async function createAdmin() {
  // .env.vercel'den bağlantı bilgisi
  const connectionString = "postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require"
  
  console.log('🔗 Bağlantı kuruluyor...')
  
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })

  try {
    await client.connect()
    console.log('✅ NeonDB PostgreSQL veritabanına bağlanıldı')

    // Şifreyi hashle
    const hashedPassword = await bcrypt.hash('Admin123!', 10)
    
    // Yeni admin kullanıcı oluştur veya güncelle
    const query = `
      INSERT INTO users (id, email, name, password, role, department, "isActive", "createdAt", "updatedAt")
      VALUES (
        gen_random_uuid()::text,
        $1,
        $2,
        $3,
        $4,
        $5,
        true,
        NOW(),
        NOW()
      )
      ON CONFLICT (email) 
      DO UPDATE SET 
        password = $3,
        role = $4,
        "isActive" = true,
        "updatedAt" = NOW()
      RETURNING id, email, name, role, department
    `

    const result = await client.query(query, [
      'superadmin@naturasfeed.com',
      'Super Admin',
      hashedPassword,
      'ADMIN',
      'Yönetim'
    ])

    console.log('\n🎉 Admin kullanıcı başarıyla oluşturuldu!\n')
    console.log('📧 Email: superadmin@naturasfeed.com')
    console.log('🔑 Şifre: Admin123!')
    console.log('👤 Rol: ADMIN')
    console.log('🏢 Departman: Yönetim')
    console.log('\n✨ Tüm yetkilere sahip bir hesap oluşturuldu.\n')
    console.log('Kullanıcı Bilgileri:', result.rows[0])

  } catch (error) {
    console.error('❌ Hata:', error.message)
    console.error(error)
    process.exit(1)
  } finally {
    await client.end()
  }
}

createAdmin()

createAdmin()
