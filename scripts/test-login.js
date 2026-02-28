require('dotenv').config({ path: '.env.vercel' })
const { Client } = require('pg')
const bcrypt = require('bcryptjs')

async function testLogin() {
  const email = 'superadmin@naturasfeed.com'
  const password = 'Admin123!'
  
  const connectionString = "postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require"
  
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })

  try {
    await client.connect()
    console.log('🔗 Veritabanına bağlanıldı')
    console.log('📧 Email:', email)
    console.log('🔑 Şifre:', password)
    console.log('')

    // Kullanıcıyı bul
    const result = await client.query(
      'SELECT id, email, name, password, role, "isActive", "failedLoginAttempts", "lockedUntil" FROM users WHERE LOWER(email) = LOWER($1)',
      [email.trim()]
    )

    if (result.rows.length === 0) {
      console.log('❌ Kullanıcı bulunamadı')
      await client.end()
      return
    }

    const user = result.rows[0]
    console.log('✅ Kullanıcı bulundu:', user.name)
    console.log('   Role:', user.role)
    console.log('   Active:', user.isActive)
    console.log('   Failed Attempts:', user.failedLoginAttempts || 0)
    console.log('   Locked Until:', user.lockedUntil || 'Not locked')
    console.log('')

    // Hesap kilidi kontrolü
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const remaining = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000)
      console.log('❌ Hesap kilitli! Kalan süre:', remaining, 'dakika')
      await client.end()
      return
    }

    // Aktif mi kontrolü
    if (!user.isActive) {
      console.log('❌ Hesap aktif değil!')
      await client.end()
      return
    }

    // Şifre kontrolü
    const isValid = await bcrypt.compare(password, user.password)
    console.log('🔐 Şifre kontrolü:', isValid ? '✅ DOĞRU' : '❌ YANLIŞ')

    if (isValid) {
      console.log('\n✅ GİRİŞ BAŞARILI!')
      console.log('Token oluşturulabilir ve kullanıcı sisteme girebilir.')
      
      // Failed attempts sıfırla
      await client.query(
        'UPDATE users SET "failedLoginAttempts" = 0, "lockedUntil" = NULL WHERE id = $1',
        [user.id]
      )
      console.log('✅ Başarısız giriş sayacı sıfırlandı')
    } else {
      console.log('\n❌ GİRİŞ BAŞARISIZ!')
      console.log('Şifre yanlış')
    }

    await client.end()

  } catch (error) {
    console.error('❌ Hata:', error.message)
    console.error(error)
    process.exit(1)
  }
}

testLogin()
