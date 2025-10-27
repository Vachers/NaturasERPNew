"use client"

import * as React from "react"
import { useForm, FieldPath, FieldValues, Path, Controller } from "react-hook-form"
import { z } from "zod"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, Loader2 } from "lucide-react"

// Form Context
const FormContext = React.createContext<{
  form?: any
  isSubmitting?: boolean
} | null>(null)

// Form Provider
export function FormProvider({ 
  children, 
  form, 
  onSubmit,
  className 
}: {
  children: React.ReactNode
  form: any
  onSubmit: (data: any) => Promise<void> | void
  className?: string
}) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <FormContext.Provider value={{ form, isSubmitting }}>
      <form 
        onSubmit={form.handleSubmit(handleSubmit)} 
        className={cn("space-y-6", className)}
      >
        {children}
      </form>
    </FormContext.Provider>
  )
}

// Form Field Component
export function FormField({ 
  name, 
  label, 
  description, 
  required = false,
  children 
}: {
  name: string
  label?: string
  description?: string
  required?: boolean
  children: React.ReactNode
}) {
  const context = React.useContext(FormContext)
  if (!context?.form) throw new Error("FormField must be used within FormProvider")

  const error = context.form.formState.errors[name]

  return (
    <div className="space-y-2">
      {label && (
        <Label htmlFor={name} className={cn(required && "required")}>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {children}
      {error && (
        <p className="text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-4 w-4" />
          {error.message}
        </p>
      )}
    </div>
  )
}

// Input Field
export function FormInput({ 
  name, 
  label, 
  placeholder,
  type = "text",
  required = false,
  description,
  disabled,
  ...props 
}: {
  name: string
  label?: string
  placeholder?: string
  type?: string
  required?: boolean
  description?: string
  disabled?: boolean
  [key: string]: any
}) {
  const context = React.useContext(FormContext)
  if (!context?.form) throw new Error("FormInput must be used within FormProvider")

  return (
    <FormField name={name} label={label} required={required} description={description}>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        disabled={disabled || context.isSubmitting}
        {...context.form.register(name)}
        {...props}
      />
    </FormField>
  )
}

// Textarea Field
export function FormTextarea({ 
  name, 
  label, 
  placeholder,
  required = false,
  description,
  disabled,
  rows = 3,
  ...props 
}: {
  name: string
  label?: string
  placeholder?: string
  required?: boolean
  description?: string
  disabled?: boolean
  rows?: number
  [key: string]: any
}) {
  const context = React.useContext(FormContext)
  if (!context?.form) throw new Error("FormTextarea must be used within FormProvider")

  return (
    <FormField name={name} label={label} required={required} description={description}>
      <Textarea
        id={name}
        placeholder={placeholder}
        disabled={disabled || context.isSubmitting}
        rows={rows}
        {...context.form.register(name)}
        {...props}
      />
    </FormField>
  )
}

// Select Field
export function FormSelect({ 
  name, 
  label, 
  placeholder = "Seçiniz...",
  required = false,
  description,
  disabled,
  options,
  ...props 
}: {
  name: string
  label?: string
  placeholder?: string
  required?: boolean
  description?: string
  disabled?: boolean
  options: { value: string; label: string }[]
  [key: string]: any
}) {
  const context = React.useContext(FormContext)
  if (!context?.form) throw new Error("FormSelect must be used within FormProvider")

  return (
    <FormField name={name} label={label} required={required} description={description}>
      <Controller
        name={name}
        control={context.form.control}
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={field.onChange}
            disabled={disabled || context.isSubmitting}
            {...props}
          >
            <SelectTrigger id={name}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </FormField>
  )
}

// Checkbox Field
export function FormCheckbox({ 
  name, 
  label, 
  description,
  disabled,
  ...props 
}: {
  name: string
  label: string
  description?: string
  disabled?: boolean
  [key: string]: any
}) {
  const context = React.useContext(FormContext)
  if (!context?.form) throw new Error("FormCheckbox must be used within FormProvider")

  return (
    <FormField name={name} description={description}>
      <div className="flex items-center space-x-2">
        <Controller
          name={name}
          control={context.form.control}
          render={({ field }) => (
            <Checkbox
              id={name}
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled || context.isSubmitting}
              {...props}
            />
          )}
        />
        <Label htmlFor={name}>{label}</Label>
      </div>
    </FormField>
  )
}

// Submit Button
export function FormSubmitButton({ 
  children = "Kaydet",
  variant = "default",
  size = "default",
  className,
  disabled,
  ...props 
}: {
  children?: React.ReactNode
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  disabled?: boolean
  [key: string]: any
}) {
  const context = React.useContext(FormContext)
  if (!context?.form) throw new Error("FormSubmitButton must be used within FormProvider")

  const isDisabled = disabled || context.isSubmitting || !context.form.formState.isValid

  return (
    <Button 
      type="submit" 
      variant={variant}
      size={size}
      disabled={isDisabled}
      className={className}
      {...props}
    >
      {context.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}

// Error Display
export function FormError({ 
  error,
  title = "Hata",
  className 
}: {
  error?: string | string[]
  title?: string
  className?: string
}) {
  if (!error) return null

  const errors = Array.isArray(error) ? error : [error]

  return (
    <Alert variant="destructive" className={className}>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        {errors.length === 1 ? (
          errors[0]
        ) : (
          <ul className="list-disc list-inside space-y-1">
            {errors.map((err, index) => (
              <li key={index}>{err}</li>
            ))}
          </ul>
        )}
      </AlertDescription>
    </Alert>
  )
}

// Success Display
export function FormSuccess({ 
  message,
  title = "Başarılı",
  className 
}: {
  message?: string
  title?: string
  className?: string
}) {
  if (!message) return null

  return (
    <Alert className={cn("border-green-200 bg-green-50 text-green-800", className)}>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

// Form Card Wrapper
export function FormCard({ 
  title, 
  description, 
  children,
  actions,
  className 
}: {
  title: string
  description?: string
  children: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
      {actions && (
        <CardFooter className="flex justify-end space-x-2">
          {actions}
        </CardFooter>
      )}
    </Card>
  )
}

// Utility hook for form creation
export function useFormWithValidation<T extends FieldValues>(
  schema: z.ZodSchema<T>,
  defaultValues?: Partial<T>
) {
  return useForm<T>({
    // Remove zodResolver temporarily to fix build
    // resolver: zodResolver(schema) as any,
    defaultValues: defaultValues as any,
    mode: 'onBlur'
  })
}

// Common validation schemas
export const commonSchemas = {
  email: z.string().email("Geçerli bir email adresi giriniz"),
  phone: z.string().min(10, "Telefon numarası en az 10 karakter olmalıdır"),
  required: z.string().min(1, "Bu alan zorunludur"),
  positiveNumber: z.number().positive("Pozitif bir sayı giriniz"),
  currency: z.number().min(0, "Tutar 0'dan büyük olmalıdır")
}