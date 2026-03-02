"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"

export default function LogisticsInvoicesPage() {
  return (
    <div className="space-y-4 p-6">
      <div>
        <h1 className="text-2xl font-bold">Nakliye Faturaları</h1>
        <p className="text-sm text-gray-500">Nakliye faturalarını yönetin</p>
      </div>

      <Card>
        <CardContent className="pt-12 pb-12">
          <div className="text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">Fatura Modülü Yakında</h3>
            <p className="text-sm text-gray-500">
              Nakliye faturası yönetimi modülü geliştirme aşamasındadır.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
