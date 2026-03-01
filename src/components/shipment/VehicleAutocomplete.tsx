"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"

interface VehicleRecord {
  id: string
  truckPlate: string
  trailerPlate?: string
  driverFullName?: string
  driverIdNumber?: string
  createdAt?: string
  updatedAt?: string
}

interface VehicleAutocompleteProps {
  field: "truck_plate" | "trailer_plate"
  value: string
  onChange: (value: string) => void
  onSelect: (vehicle: VehicleRecord) => void
  placeholder?: string
  disabled?: boolean
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export default function VehicleAutocomplete({
  field,
  value,
  onChange,
  onSelect,
  placeholder,
  disabled = false
}: VehicleAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<VehicleRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Debounced search function
  const debouncedSearch = useMemo(
    () =>
      debounce(async (searchTerm: string) => {
        if (searchTerm.length < 2) {
          setSuggestions([])
          setShowSuggestions(false)
          return
        }

        setLoading(true)
        try {
          const res = await fetch(
            `/api/vehicles/autocomplete?search=${encodeURIComponent(searchTerm)}&field=${field}`
          )
          const data = await res.json()
          if (data.success) {
            setSuggestions(data.data)
            setShowSuggestions(data.data.length > 0)
          }
        } catch (error) {
          console.error("Autocomplete error:", error)
          setSuggestions([])
          setShowSuggestions(false)
        } finally {
          setLoading(false)
        }
      }, 300),
    [field]
  )

  // Trigger search when value changes
  useEffect(() => {
    debouncedSearch(value)
  }, [value, debouncedSearch])

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleSelect = (vehicle: VehicleRecord) => {
    onSelect(vehicle)
    setShowSuggestions(false)
    setSuggestions([])
  }

  const defaultPlaceholder = field === "truck_plate" ? "Çekici Plaka" : "Dorse Plaka"

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || defaultPlaceholder}
          disabled={disabled}
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowSuggestions(true)
            }
          }}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>
      
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((vehicle) => (
            <button
              key={vehicle.id}
              type="button"
              className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-700"
              onClick={() => handleSelect(vehicle)}
            >
              <div className="font-medium text-sm">
                {vehicle.truckPlate}
                {vehicle.trailerPlate && ` / ${vehicle.trailerPlate}`}
              </div>
              {vehicle.driverFullName && (
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                  {vehicle.driverFullName}
                  {vehicle.driverIdNumber && ` - ${vehicle.driverIdNumber}`}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
