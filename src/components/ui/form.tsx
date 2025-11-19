import React from 'react'

export const Form: React.FC<any> = ({ children, ...props }) => {
  return <form {...props}>{children}</form>
}

export const FormControl: React.FC<any> = ({ children, ...props }) => {
  return <div {...props}>{children}</div>
}

export const FormDescription: React.FC<any> = ({ children, ...props }) => {
  return <p {...props}>{children}</p>
}

export const FormField: React.FC<any> = ({ children, ...props }) => {
  return <div {...props}>{children}</div>
}

export const FormItem: React.FC<any> = ({ children, ...props }) => {
  return <div {...props}>{children}</div>
}

export const FormLabel: React.FC<any> = ({ children, ...props }) => {
  return <label {...props}>{children}</label>
}

export const FormMessage: React.FC<any> = ({ children, ...props }) => {
  return <p {...props}>{children}</p>
}

export default Form
