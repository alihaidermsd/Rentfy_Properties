import React from 'react'

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>

export const Select: React.FC<SelectProps & { onValueChange?: (v: any) => void }> = ({ children, onValueChange, ...props }) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onValueChange) onValueChange(e.target.value)
    if (props.onChange) props.onChange(e)
  }

  return (
    <select {...props} onChange={handleChange}>
      {children}
    </select>
  )
}

export const SelectTrigger = (p: any) => <div {...p} />
export const SelectContent = (p: any) => <div {...p} />
export const SelectItem = (p: any) => <option {...p} />
export const SelectValue = (p: any) => <span {...p} />

export default Select
