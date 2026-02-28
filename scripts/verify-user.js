require('dotenv').config({ path: '.env.vercel' })
const { Client } = require('pg')
const bcrypt = require('bcryptjs')

async function verifyUser() {
  const connectionString = "postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require"
  
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })

  try {
    await client.connect()
    console.log('✅ Veritabanına bağlanıldı')

    // Kullanıcıyı kontrol et
    const result = await client.query(
      "SELECT id, email, name, password, role, \"isActive\" FROM users WHERE email = 'superadmin@naturasfeed.com'"
    )
    
    if (result.rows.length === 0) {
      console.log('❌ Kullanıcı bulunamadı!')
      await client.end()
      return
    }

    const user = result.rows[0]
    console.log('\n📋 Kullanıcı Bilgileri:')
    console.log('ID:', user.id)
    console.log('Email:', user.email)
    console.log('Name:', user.name)
    console.log('Role:', user.role)
    console.log('Active:', user.isActive)
    console.log('Password Hash:', user.password.substring(0, 20) + '...')

    // Şifreyi test et
    const testPassword = 'Admin123!'
    const isValid = await bcrypt.compare(testPassword, user.password)
    
    console.log('\n🔐 Şifre Testi:')
    console.log('Test Şifresi:', testPassword)
    console.log('Sonuç:', isValid ? '✅ DOĞRU' : '❌ YANLIŞ')

    if (!isValid) {
      console.log('\n⚠️  Şifre yanlış! Yeni şifre oluşturuluyor...')
      const newHash = await bcrypt.hash(testPassword, 10)
      
      await client.query(
        'UPDATE users SET password = $1, "updatedAt" = NOW() WHERE email = $2',
        [newHash, 'superadmin@naturasfeed.com']
      )
      
      console.log('✅ Şifre güncellendi!')
      
      // Tekrar test et
      const recheck = await client.query(
        "SELECT password FROM users WHERE email = 'superadmin@naturasfeed.com'"
      )
      const recheckValid = await bcrypt.compare(testPassword, recheck.rows[0].password)
      console.log('Yeni şifre testi:', recheckValid ? '✅ DOĞRU' : '❌ YANLIŞ')
    }

    await client.end()
    
    console.log('\n✅ İşlem tamamlandı!')
    console.log('\nGiriş Bilgileri:')
    console.log('📧 Email: superadmin@naturasfeed.com')
    console.log('🔑 Şifre: Admin123!')

  } catch (error) {
    console.error('❌ Hata:', error.message)
    console.error(error)
    process.exit(1)
  }
}

verifyUser()
