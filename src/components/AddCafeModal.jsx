import { useRef, useState } from 'react'
import { Heart, ImagePlus, Info, Plus, Store, X } from 'lucide-react'
import Modal from './Modal.jsx'
import { CATEGORIES, DRINKS, FALLBACK_CAFE_IMAGES } from '../data.js'

const NEIGHBORHOODS = [
  'Center',
  'Lent',
  'Tabor',
  'Koroška vrata',
  'Radvanje',
  'Studenci',
  'Other',
]

const VIBES = CATEGORIES.filter((cat) => cat.id !== 'all')

const DEFAULT_PRICES = {
  espresso: '2.00',
  macchiato: '2.40',
  cappuccino: '2.80',
  latte: '3.20',
  flatwhite: '3.00',
  matcha: '3.30',
}

/** Read a photo, shrink it on a canvas and return a compact JPEG data URL. */
function shrinkPhoto(file, maxSize = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#fff8f4'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      } catch (error) {
        reject(error)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not read that image.'))
    }
    img.src = objectUrl
  })
}

export default function AddCafeModal({ onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [neighborhood, setNeighborhood] = useState('Center')
  const [address, setAddress] = useState('')
  const [vibe, setVibe] = useState('cosy')
  const [hours, setHours] = useState('')
  const [blurb, setBlurb] = useState('')
  const [prices, setPrices] = useState(DEFAULT_PRICES)
  const [photo, setPhoto] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [errors, setErrors] = useState({})
  const fileRef = useRef(null)

  const clearError = (key) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPhotoError('')
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a photo file (JPG, PNG or HEIC).')
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    if (file.size > 12 * 1024 * 1024) {
      setPhotoError('That photo is over 12 MB — please pick a smaller one.')
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    setPhotoBusy(true)
    try {
      const dataUrl = await shrinkPhoto(file)
      setPhoto(dataUrl)
      clearError('photo')
    } catch {
      setPhotoError('We couldn’t read that photo. Try a JPG or PNG instead.')
    } finally {
      setPhotoBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removePhoto = () => {
    setPhoto('')
    setPhotoError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const vibeLabel = VIBES.find((v) => v.id === vibe)?.label ?? 'Cosy'

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const trimmedName = name.trim()
    if (trimmedName.length < 2) nextErrors.name = 'Give your café a name.'
    if (trimmedName.length > 48) nextErrors.name = 'Keep the name under 48 characters.'

    const pricesCents = {}
    for (const drink of DRINKS) {
      const raw = String(prices[drink.id] ?? '').replace(',', '.').trim()
      const value = Number(raw)
      if (!raw || !Number.isFinite(value) || value < 0.5 || value > 15) {
        nextErrors.prices = 'Add a price between €0.50 and €15.00 for every drink.'
        break
      }
      pricesCents[drink.id] = Math.round(value * 100)
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    onSubmit({
      name: trimmedName,
      neighborhood,
      address: address.trim(),
      category: vibe,
      hours: hours.trim(),
      blurb: blurb.trim(),
      prices: pricesCents,
      photo,
    })
  }

  const fallbackPreview = FALLBACK_CAFE_IMAGES[vibe]

  return (
    <Modal onClose={onClose} labelledBy="add-cafe-title" size="md" className="add-cafe-modal">
      <div className="add-modal-head add-cafe-head">
        <span className="add-modal-kicker">
          <Store size={13} strokeWidth={2.4} />
          new spot alert
        </span>
        <h2 id="add-cafe-title">Add a coffee shop.</h2>
        <p>
          Found a hidden gem? Put it on the guide for every coffee lover in Maribor — with its
          prices, vibe and a photo.
        </p>
        <span className="add-modal-steam add-cafe-head-icon" aria-hidden="true">
          <Store size={30} strokeWidth={1.9} />
        </span>
      </div>

      <form className="add-form add-cafe-form" onSubmit={handleSubmit} noValidate>
        <div className={`form-field ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="cafe-name">Café name</label>
          <input
            id="cafe-name"
            type="text"
            placeholder="e.g. Kavarnica na vogalu"
            maxLength={48}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              clearError('name')
            }}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && (
            <span className="field-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="cafe-neighborhood">Neighbourhood</label>
            <div className="select-wrap">
              <select
                id="cafe-neighborhood"
                value={neighborhood}
                onChange={(event) => setNeighborhood(event.target.value)}
              >
                {NEIGHBORHOODS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="cafe-hours">
              Hours <span className="label-optional">optional</span>
            </label>
            <input
              id="cafe-hours"
              type="text"
              placeholder="Daily · 8:00–20:00"
              maxLength={40}
              value={hours}
              onChange={(event) => setHours(event.target.value)}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="cafe-address">
            Street &amp; number <span className="label-optional">optional</span>
          </label>
          <input
            id="cafe-address"
            type="text"
            placeholder="e.g. Gosposka ulica 10"
            maxLength={60}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>

        <fieldset className="form-field">
          <legend>What’s the vibe?</legend>
          <div className="drink-picker">
            {VIBES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`drink-option ${option.id === vibe ? 'is-active' : ''}`}
                onClick={() => setVibe(option.id)}
                aria-pressed={option.id === vibe}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form-field">
          <label htmlFor="cafe-blurb">
            One little line about it <span className="label-optional">optional</span>
          </label>
          <textarea
            id="cafe-blurb"
            rows={2}
            placeholder="Cosy corners, homemade cake, the friendliest barista on the block…"
            maxLength={170}
            value={blurb}
            onChange={(event) => setBlurb(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="cafe-photo">
            A photo <span className="label-optional">optional</span>
          </label>
          <div className="photo-uploader">
            <label className={`photo-drop ${photo ? 'has-photo' : ''}`}>
              <input
                ref={fileRef}
                id="cafe-photo"
                type="file"
                accept="image/*"
                className="photo-input"
                onChange={handlePhoto}
                aria-label="Choose a photo for the café"
              />
              {photo ? (
                <>
                  <img className="photo-preview" src={photo} alt="Preview of your café photo" />
                  <span className="photo-overlay">
                    <ImagePlus size={15} strokeWidth={2.3} />
                    {photoBusy ? 'Preparing photo…' : 'Tap to change photo'}
                  </span>
                </>
              ) : (
                <span className="photo-empty">
                  <span className="photo-empty-icon">
                    <ImagePlus size={22} strokeWidth={2} />
                  </span>
                  <span className="photo-empty-copy">
                    <strong>{photoBusy ? 'Preparing your photo…' : 'Tap to add a photo'}</strong>
                    <small>From your phone or computer · JPG or PNG</small>
                  </span>
                </span>
              )}
            </label>
            {photo ? (
              <button type="button" className="photo-remove" onClick={removePhoto}>
                <X size={14} strokeWidth={2.6} />
                Remove photo
              </button>
            ) : (
              <div className="photo-fallback-note">
                <img src={fallbackPreview} alt="" />
                <span>No photo handy? We’ll start it with a pretty cup like this.</span>
              </div>
            )}
          </div>
          {photoError && (
            <span className="field-error" role="alert">
              {photoError}
            </span>
          )}
        </div>

        <fieldset className={`form-field price-fieldset ${errors.prices ? 'has-error' : ''}`}>
          <legend>
            Prices today <span className="label-optional">prefilled — adjust to match the menu</span>
          </legend>
          <div className="cafe-price-grid">
            {DRINKS.map((drink) => (
              <div key={drink.id} className="cafe-price-field">
                <label htmlFor={`new-price-${drink.id}`}>{drink.name}</label>
                <div className="price-input-wrap">
                  <span>€</span>
                  <input
                    id={`new-price-${drink.id}`}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={prices[drink.id]}
                    onChange={(event) => {
                      setPrices((prev) => ({ ...prev, [drink.id]: event.target.value }))
                      clearError('prices')
                    }}
                    aria-invalid={Boolean(errors.prices)}
                  />
                </div>
              </div>
            ))}
          </div>
          {errors.prices && (
            <span className="field-error" role="alert">
              {errors.prices}
            </span>
          )}
        </fieldset>

        <div className="form-summary">
          <span className="form-summary-icon">
            <Info size={15} strokeWidth={2.3} />
          </span>
          <p>
            You’re adding <strong>{name.trim() || 'your café'}</strong> in{' '}
            <strong>{neighborhood}</strong> as a <strong>{vibeLabel}</strong> spot. Its price
            story starts today — you can log new prices any time.
          </p>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={photoBusy}>
          <Plus size={18} strokeWidth={2.6} />
          Add this café
          <Heart size={15} fill="currentColor" strokeWidth={0} />
        </button>
        <p className="form-privacy">
          Saved in this browser only — no account, no email, just good coffee karma.
        </p>
      </form>
    </Modal>
  )
}
