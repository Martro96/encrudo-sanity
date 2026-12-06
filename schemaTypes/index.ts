import {category} from './documents/category'
import {homePage} from './documents/homePage'
import {product} from './documents/product'
import {projectPage} from './documents/projectPage'
import {shippingSettings} from './documents/shippingSettings'
import {siteSettings} from './documents/siteSettings'
import {tag} from './documents/tag'
import {featuredProduct} from './objects/featuredProduct'
import {galleryImage} from './objects/galleryImage'
import {pricing} from './objects/pricing'
import {productVariant} from './objects/productVariant'
import {shippingZone} from './objects/shippingZone'
import {socialLink} from './objects/socialLink'

export const schemaTypes = [
  product,
  category,
  tag,
  homePage,
  projectPage,
  siteSettings,
  shippingSettings,
  productVariant,
  pricing,
  galleryImage,
  featuredProduct,
  shippingZone,
  socialLink,
]
