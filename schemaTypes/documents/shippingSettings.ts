import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {SHIPPING_COUNTRY_OPTIONS} from '../objects/shippingZone'

type ZoneValue = {zoneName?: string; countries?: string[]; enabled?: boolean}

const countryName = (code: string) =>
  SHIPPING_COUNTRY_OPTIONS.find((option) => option.value === code)?.title ?? code

export const shippingSettings = defineType({
  name: 'shippingSettings',
  title: 'Configuración de envíos',
  type: 'document',
  icon: EarthGlobeIcon,
  description:
    'Zonas, países y precios de envío de la tienda. Los cambios se aplican a la web solo al pulsar «Publicar». Si algo no funciona, no borres la configuración: desactiva la zona y avisa a Marta.',
  fields: [
    defineField({
      name: 'zones',
      title: 'Zonas de envío',
      description:
        'Cada zona agrupa países que pagan el mismo precio de envío. Los clientes eligen su país al hacer el pedido y ven el precio del envío antes de pagar.',
      type: 'array',
      of: [defineArrayMember({type: 'shippingZone'})],
      validation: (rule) => [
        rule.required().min(1).error('Crea al menos una zona de envío'),
        rule.custom((zones) => {
          // A country must resolve to exactly one price — overlaps make the
          // applicable rate ambiguous and the checkout refuses the order.
          const seen = new Map<string, string>()
          for (const zone of (zones as ZoneValue[] | undefined) ?? []) {
            const name = zone.zoneName ?? 'una zona sin nombre'
            for (const country of zone.countries ?? []) {
              const previous = seen.get(country)
              if (previous) {
                return `${countryName(country)} está en dos zonas («${previous}» y «${name}»). Déjalo solo en una.`
              }
              seen.set(country, name)
            }
          }
          return true
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Configuración de envíos'})},
})
