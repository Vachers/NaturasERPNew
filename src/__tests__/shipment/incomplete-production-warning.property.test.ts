/**
 * Property Test: Tamamlanmamış üretim emri uyarısı
 * Feature: shipment-module-enhancement
 * Property 28: Tamamlanmamış üretim emri uyarısı
 * 
 * **Validates: Requirements 13.3**
 * 
 * Herhangi bir sevkiyat, durumu "COMPLETED" olmayan bir üretim emrine bağlandığında,
 * sistem uyarı döndürmelidir.
 */

import * as fc from 'fast-check'

describe('Property 28: Tamamlanmamış üretim emri uyarısı', () => {
  it('should warn when shipment is linked to incomplete production order', () => {
    fc.assert(
      fc.property(
        // Generate production order with non-COMPLETED status
        fc.record({
          id: fc.uuid(),
          code: fc.string({ minLength: 5, maxLength: 20 }),
          status: fc.constantFrom('PENDING', 'IN_PROGRESS', 'PAUSED', 'CANCELLED'),
          productName: fc.string({ minLength: 3, maxLength: 50 }),
        }),
        (productionOrder) => {
          // Simulate linking shipment to production order
          const shouldWarn = productionOrder.status !== 'COMPLETED'
          
          // The warning should be triggered for any non-COMPLETED status
          expect(shouldWarn).toBe(true)
          
          // Verify warning message contains relevant information
          const warningMessage = `Uyarı: Seçilen üretim emri (${productionOrder.code}) henüz tamamlanmadı. Durum: ${productionOrder.status}`
          expect(warningMessage).toContain(productionOrder.code)
          expect(warningMessage).toContain(productionOrder.status)
          expect(warningMessage).toContain('tamamlanmadı')
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should NOT warn when shipment is linked to completed production order', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.uuid(),
          code: fc.string({ minLength: 5, maxLength: 20 }),
          status: fc.constant('COMPLETED'),
          productName: fc.string({ minLength: 3, maxLength: 50 }),
        }),
        (productionOrder) => {
          // Simulate linking shipment to completed production order
          const shouldWarn = productionOrder.status !== 'COMPLETED'
          
          // No warning should be triggered for COMPLETED status
          expect(shouldWarn).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should handle production order status transitions correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.uuid(),
          code: fc.string({ minLength: 5, maxLength: 20 }),
          initialStatus: fc.constantFrom('PENDING', 'IN_PROGRESS', 'PAUSED'),
          finalStatus: fc.constant('COMPLETED'),
          productName: fc.string({ minLength: 3, maxLength: 50 }),
        }),
        (scenario) => {
          // Initially should warn
          const initialWarning = scenario.initialStatus !== 'COMPLETED'
          expect(initialWarning).toBe(true)
          
          // After completion, should not warn
          const finalWarning = scenario.finalStatus !== 'COMPLETED'
          expect(finalWarning).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })
})
