const valuesIDK = ['other', 'unspecified']

export const formatICDURI = (value: string): string => {
  const formatValue = value.split('/')
  const lastValue = formatValue.at(-1)

  if (!lastValue) {
    throw new Error('Error formating ICD URI')
  }

  if (valuesIDK.includes(lastValue.toLocaleLowerCase())) {
    const lastLastValue = formatValue.at(-2)
    if (!lastLastValue) {
      throw new Error('Error formating ICD URI')
    }
    return lastLastValue
  }
  return lastValue
}
