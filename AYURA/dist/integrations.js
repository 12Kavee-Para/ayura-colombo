/**
 * Local preview adapters. Replace these methods when the business is ready.
 * No contact data is persisted or sent. No API keys belong in this module.
 * The service should return {reference:string} only after accepting a request.
 */
export const integrations = {
  assistant({group, language, treatment}){
    return group
  },
  async whatsapp({message, language, treatment}){
    if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(message)
      return 'copied'
    }
    return 'select'
  },
  async submit({kind, fields, language}){
    return null
  }
}
