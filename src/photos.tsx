import { useState } from 'react'
import type { ReactNode } from 'react'
import { AssetPicture, GoalPicture } from './art'
import hills from './photos/hills.webp'
import land from './photos/land.webp'
import apartments from './photos/apartments.webp'
import house from './photos/house.webp'
import car from './photos/car.webp'
import clothes from './photos/clothes.webp'
import furniture from './photos/furniture.webp'
import phone from './photos/phone.webp'
import phoneSmall from './photos/phone-small.webp'

/** Add ?drawn to the address to compare with the illustrated version. */
export const usePhotos = typeof location === 'undefined' || !new URLSearchParams(location.search).has('drawn')

const PHOTOS = { hills, land, apartments, house, car, clothes, furniture, phone, phoneSmall }
export type PhotoName = keyof typeof PHOTOS

export const Photo = ({ name, alt = '', onError }: { name: PhotoName; alt?: string; onError?: () => void }) => <img className="photo" src={PHOTOS[name]} alt={alt} onError={onError} />
/** Fetches every photo early, so they are there if the connection drops later. */
export const keepPhotos = () => Object.values(PHOTOS).forEach((src) => { new Image().src = src })

/** Shows the photo, or the drawing when there is no photo, it can't be loaded, or the drawn version is on. */
export function Art({ photo, children }: { photo?: PhotoName; children: ReactNode }) {
  const [lost, setLost] = useState(false)
  return photo && usePhotos && !lost ? <Photo name={photo} onError={() => setLost(true)} /> : children
}

const ASSET_PHOTOS = { Land: 'land', Car: 'car', Home: 'house', Apartments: 'apartments' } as const
export const AssetArt = ({ id }: Parameters<typeof AssetPicture>[0]) => <Art photo={ASSET_PHOTOS[id]}><AssetPicture id={id} /></Art>
const GOAL_PHOTOS: Partial<Record<string, PhotoName>> = { Phone: 'phoneSmall', Clothes: 'clothes', Furniture: 'furniture' }
/** Picture files for the 3D badge. */
export const GOAL_FILES: Partial<Record<string, string>> = { Phone: phoneSmall, Clothes: clothes, Furniture: furniture }
export const GoalArt = ({ id }: Parameters<typeof GoalPicture>[0]) => <Art photo={GOAL_PHOTOS[id]}><GoalPicture id={id} /></Art>
