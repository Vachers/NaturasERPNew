// Add sample supplier accounts via API
async function addSampleSuppliers() {
  const suppliers = [
    {
      name: 'ABC Hammadde Tedarik A.Ş.',
      type: 'TEDARIKCI',
      taxNumber: '1234567890',
      taxOffice: 'Kadıköy',
      phone: '0216 555 0001',
      email: 'info@abchammadde.com',
      billingCity: 'İstanbul',
      creditLimit: 500000,
      isActive: true
    },
    {
      name: 'XYZ Kimya San. Tic. Ltd. Şti.',
      type: 'TEDARIKCI',
      taxNumber: '0987654321',
      taxOffice: 'Konak',
      phone: '0232 555 0002',
      email: 'satis@xyzkimya.com',
      billingCity: 'İzmir',
      creditLimit: 300000,
      isActive: true
    },
    {
      name: 'DEF Ambalaj Malzemeleri',
      type: 'TEDARIKCI',
      taxNumber: '5555555555',
      taxOffice: 'Çankaya',
      phone: '0312 555 0003',
      email: 'info@defambalaj.com',
      billingCity: 'Ankara',
      creditLimit: 200000,
      isActive: true
    }
  ];

  console.log('Tedarikçi hesapları ekleniyor...\n');

  for (const supplier of suppliers) {
    try {
      const response = await fetch('https://pareto-erp-carltons-projects-f96f72e5.vercel.app/api/current-accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(supplier)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log(`✓ ${supplier.name} eklendi (Kod: ${data.data.code})`);
      } else {
        console.log(`✗ ${supplier.name} eklenemedi: ${data.error}`);
      }
    } catch (error) {
      console.log(`✗ ${supplier.name} eklenemedi: ${error.message}`);
    }
  }

  console.log('\nİşlem tamamlandı!');
}

addSampleSuppliers();
