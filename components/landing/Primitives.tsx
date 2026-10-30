import React, { type ComponentPropsWithoutRef, type ElementType } from 'react'

export function Container({
  className = '',
  children,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

type SectionProps<T extends ElementType = 'section'> = {
  as?: T
  className?: string
  children?: React.ReactNode
} & ComponentPropsWithoutRef<T>

export function Section<T extends ElementType = 'section'>({
  as,
  className = '',
  children,
  ...props
}: SectionProps<T>) {
  const Component = as || 'section'
  return (
    <Component className={`py-16 sm:py-24 lg:py-28 ${className}`} {...props}>
      {children}
    </Component>
  )
}

export function Card({
  className = '',
  children,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={`rounded-2xl border border-stone-200/70 bg-white p-6 shadow-card transition-all duration-300 sm:p-8 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
