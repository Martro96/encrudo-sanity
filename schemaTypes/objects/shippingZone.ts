import {defineArrayMember, defineField, defineType, type ValidationContext} from 'sanity'

// Countries Encrudo may ship to, shown with their Spanish names so Jorel
// never handles ISO codes. The value stored is the ISO 3166-1 alpha-2 code
// the checkout API validates against.
export const SHIPPING_COUNTRY_OPTIONS = [
  {title: 'España', value: 'ES'},
  {title: 'Alemania', value: 'DE'},
  {title: 'Austria', value: 'AT'},
  {title: 'Bélgica', value: 'BE'},
  {title: 'Bulgaria', value: 'BG'},
  {title: 'Chipre', value: 'CY'},
  {title: 'Croacia', value: 'HR'},
  {title: 'Dinamarca', value: 'DK'},
  {title: 'Eslovaquia', value: 'SK'},
  {title: 'Eslovenia', value: 'SI'},
  {title: 'Estonia', value: 'EE'},
  {title: 'Finlandia', value: 'FI'},
  {title: 'Francia', value: 'FR'},
  {title: 'Grecia', value: 'GR'},
  {title: 'Hungría', value: 'HU'},
  {title: 'Irlanda', value: 'IE'},
  {title: 'Italia', value: 'IT'},
  {title: 'Letonia', value: 'LV'},
  {title: 'Lituania', value: 'LT'},
  {title: 'Luxemburgo', value: 'LU'},
  {title: 'Malta', value: 'MT'},
  {title: 'Noruega', value: 'NO'},
  {title: 'Países Bajos', value: 'NL'},
  {title: 'Polonia', value: 'PL'},
  {title: 'Portugal', value: 'PT'},
  {title: 'Reino Unido', value: 'GB'},
  {title: 'República Checa', value: 'CZ'},
  {title: 'Rumanía', value: 'RO'},
  {title: 'Suecia', value: 'SE'},
  {title: 'Suiza', value: 'CH'},
]

// Special Spanish territories that can be excluded per zone. The checkout
// derives the postal prefixes itself — Jorel never types numbers.
export const SPANISH_TERRITORY_OPTIONS = [
  {title: 'Islas Canarias', value: 'canarias'},
  {title: 'Ceuta', value: 'ceuta'},
  {title: 'Melilla', value: 'melilla'},
]

type ZoneValue = {
  countries?: string[]
  priceEur?: number
  deliveryDaysMin?: number
  deliveryDaysMax?: number
}

const decimals = (n: number) => Math.abs(Math.round(n * 100) - n * 100) < 1e-9

const zone = (context: ValidationContext): ZoneValue =>
  (context.parent as ZoneValue | undefined) ?? {}

export const shippingZone = defineType({
  name: 'shippingZone',
  title: 'Zona de envío',
  type: 'object',
  fields: [
    defineField({
      name: 'zoneName',
      title: 'Nombre de la zona',
      description:
        'Nombre interno de la zona, ej.: «Península y Baleares» o «Europa». Los clientes también lo ven como nombre del envío al pagar.',
      type: 'string',
      validation: (rule) => rule.required().max(80).error('Pon un nombre a la zona (máx. 80 caracteres)'),
    }),
    defineField({
      name: 'enabled',
      title: 'Zona activa',
      description:
        'Desactívala para dejar de enviar a estos destinos sin borrar la zona. Los cambios se aplican al publicar.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'countries',
      title: 'Países de la zona',
      description:
        'Todos los países de esta lista pagan el mismo precio de envío. Un país solo puede estar en UNA zona.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {list: SHIPPING_COUNTRY_OPTIONS},
      validation: (rule) => [
        rule.required().min(1).error('Elige al menos un país para la zona'),
        rule.custom((countries) => {
          const list = (countries as string[] | undefined) ?? []
          return new Set(list).size === list.length ? true : 'Hay países repetidos en esta zona'
        }),
      ],
    }),
    defineField({
      name: 'excludedSpanishTerritories',
      title: 'Territorios españoles excluidos',
      description:
        'Territorios de España a los que NO se envía. El cliente que elija uno de estos destinos no podrá pagar. Por ejemplo: Península y Baleares = marcar las tres.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {list: SPANISH_TERRITORY_OPTIONS},
      hidden: ({parent}) => !((parent as ZoneValue | undefined)?.countries ?? []).includes('ES'),
      validation: (rule) =>
        rule.custom((territories) => {
          const list = (territories as string[] | undefined) ?? []
          return new Set(list).size === list.length ? true : 'Hay territorios repetidos'
        }),
    }),
    defineField({
      name: 'priceEur',
      title: 'Precio del envío (€)',
      description:
        'Precio fijo del envío a esta zona, en euros con hasta 2 decimales (ej.: 5 ó 12,50). No hay envío gratuito: el mínimo es 0,01 €.',
      type: 'number',
      validation: (rule) =>
        rule.custom((value, context) => {
          if (typeof value === 'number' && !decimals(value)) return 'Usa como máximo 2 decimales'
          if (value === undefined) return 'Indica el precio del envío'
          return (value as number) > 0 ? true : 'El precio debe ser mayor que 0 €'
        }),
    }),
    defineField({
      name: 'deliveryDaysMin',
      title: 'Entrega mínima (días laborables)',
      description: 'Opcional. Plazo estimado más corto, ej.: 3. Se muestra al cliente al pagar.',
      type: 'number',
      validation: (rule) =>
        rule.custom((value, context) => {
          if (value === undefined) return true
          if (!Number.isInteger(value) || value < 1 || value > 90) return 'Debe ser un número de días entre 1 y 90'
          const max = zone(context).deliveryDaysMax
          return max === undefined || value <= max ? true : 'No puede ser mayor que la entrega máxima'
        }),
    }),
    defineField({
      name: 'deliveryDaysMax',
      title: 'Entrega máxima (días laborables)',
      description: 'Opcional. Plazo estimado más largo, ej.: 7.',
      type: 'number',
      validation: (rule) =>
        rule.custom((value, context) => {
          if (value === undefined) return true
          if (!Number.isInteger(value) || value < 1 || value > 90) return 'Debe ser un número de días entre 1 y 90'
          const min = zone(context).deliveryDaysMin
          return min === undefined || value >= min ? true : 'No puede ser menor que la entrega mínima'
        }),
    }),
  ],
  preview: {
    select: {zoneName: 'zoneName', priceEur: 'priceEur', enabled: 'enabled', countries: 'countries'},
    prepare({zoneName, priceEur, enabled, countries}) {
      const names = (countries ?? [])
        .map((code: string) => SHIPPING_COUNTRY_OPTIONS.find((o) => o.value === code)?.title ?? code)
        .join(', ')
      return {
        title: zoneName ?? 'Zona de envío',
        subtitle: `${enabled === false ? '⏸ Desactivada · ' : ''}${typeof priceEur === 'number' ? `${priceEur} € · ` : ''}${names}`,
      }
    },
  },
})
