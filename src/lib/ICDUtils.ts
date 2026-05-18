export const formatICDURI = (value: string): string => {
  const formatValue = value.split('/').at(-1)
  return formatValue || ''
}
