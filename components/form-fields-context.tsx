"use client"

import { createContext, useContext } from "react"

// Los campos reutilizables de los formatos deben declararse FUERA del componente de la página.
// Si se declaran dentro, React los trata como un componente nuevo en cada tecla, vuelve a crear
// el <input> y se pierde el foco (solo se puede escribir letra por letra).
// Este contexto les da acceso al formulario sin tener que declararlos dentro.
interface FormFieldsValue {
  form: Record<string, unknown>
  errors: Record<string, string>
  handleChange: (name: string, value: string) => void
}

const FormFieldsContext = createContext<FormFieldsValue>({
  form: {},
  errors: {},
  handleChange: () => {},
})

export const FormFieldsProvider = FormFieldsContext.Provider

export function useFormFields() {
  const { form, errors, handleChange } = useContext(FormFieldsContext)
  const value = (name: string) => String(form[name] ?? "")
  return { value, errors, handleChange }
}
