import { useState } from 'react'
import { Heart, Info, Plus } from 'lucide-react'
import Modal from './Modal.jsx'
import { CAFES, DRINKS, MIN_DATE, TODAY_ISO } from '../data.js'

export default function AddPriceModal({ initial, cafes = CAFES, onClose, onSubmit }) {
  const [cafeId, setCafeId] = useState(initial?.cafeId || cafes[0].id)
  const [drinkId, setDrinkId] = useState(initial?.drinkId || 'cappuccino')
  const [price, setPrice] = useState('')
  const [date, setDate] = useState(TODAY_ISO)
  const [author, setAuthor] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})

  const selectedCafe = cafes.find((c) => c.id === cafeId) ?? cafes[0]
  const selectedDrink = DRINKS.find((d) => d.id === drinkId) ?? DRINKS[0]

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const parsedPrice = Number(String(price).replace(',', '.'))

    if (!String(price).trim() || !Number.isFinite(parsedPrice)) {
      nextErrors.price = 'Pop in the price you paid.'
    } else if (parsedPrice < 0.5 || parsedPrice > 15) {
      nextErrors.price = 'A coffee between €0.50 and €15.00, please.'
    }
    if (!date) {
      nextErrors.date = 'Pick the day you sipped it.'
    } else if (date > TODAY_ISO) {
      nextErrors.date = 'We can’t track future prices just yet.'
    } else if (date < MIN_DATE) {
      nextErrors.date = 'Please choose a date within the last 24 months.'
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    onSubmit({
      cafeId,
      drinkId,
      price: Math.round(parsedPrice * 100) / 100,
      date,
      author: author.trim() || 'Coffee lover',
      note: note.trim(),
    })
  }

  return (
    <Modal onClose={onClose} labelledBy="add-price-title" size="sm" className="add-modal">
      <div className="add-modal-head">
        <span className="add-modal-kicker">
          <Heart size={13} fill="currentColor" strokeWidth={0} />
          spotted a new price?
        </span>
        <h2 id="add-price-title">Share the sip.</h2>
        <p>Twenty seconds of your time keeps Maribor’s coffee map fresh for everyone.</p>
        <span className="add-modal-steam" aria-hidden="true">
          ♨
        </span>
      </div>

      <form className="add-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="price-cafe">Which café?</label>
          <div className="select-wrap">
            <select
              id="price-cafe"
              value={cafeId}
              onChange={(event) => setCafeId(event.target.value)}
            >
              {cafes.map((cafe) => (
                <option key={cafe.id} value={cafe.id}>
                  {cafe.name} · {cafe.neighborhood}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="form-field">
          <legend>What did you order?</legend>
          <div className="drink-picker">
            {DRINKS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`drink-option ${d.id === drinkId ? 'is-active' : ''}`}
                onClick={() => setDrinkId(d.id)}
                aria-pressed={d.id === drinkId}
              >
                {d.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form-row">
          <div className={`form-field ${errors.price ? 'has-error' : ''}`}>
            <label htmlFor="price-amount">Price you paid</label>
            <div className="price-input-wrap">
              <span>€</span>
              <input
                id="price-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="2.90"
                value={price}
                onChange={(event) => {
                  setPrice(event.target.value)
                  if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }))
                }}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? 'price-error' : undefined}
              />
            </div>
            {errors.price && (
              <span className="field-error" id="price-error" role="alert">
                {errors.price}
              </span>
            )}
          </div>

          <div className={`form-field ${errors.date ? 'has-error' : ''}`}>
            <label htmlFor="price-date">When was it?</label>
            <input
              id="price-date"
              type="date"
              value={date}
              min={MIN_DATE}
              max={TODAY_ISO}
              onChange={(event) => {
                setDate(event.target.value)
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }))
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
            />
            {errors.date && (
              <span className="field-error" id="date-error" role="alert">
                {errors.date}
              </span>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="price-author">
              Your name <span className="label-optional">optional</span>
            </label>
            <input
              id="price-author"
              type="text"
              placeholder="Coffee lover"
              maxLength={24}
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="price-note">
              Little note <span className="label-optional">optional</span>
            </label>
            <input
              id="price-note"
              type="text"
              placeholder="Oat milk was extra…"
              maxLength={90}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
        </div>

        <div className="form-summary">
          <span className="form-summary-icon">
            <Info size={15} strokeWidth={2.3} />
          </span>
          <p>
            You’re logging a <strong>{selectedDrink.name.toLowerCase()}</strong> at{' '}
            <strong>{selectedCafe.name}</strong>. Only add a price you actually paid — it appears
            on the chart straight away.
          </p>
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          <Plus size={18} strokeWidth={2.6} />
          Add this price
          <Heart size={15} fill="currentColor" strokeWidth={0} />
        </button>
        <p className="form-privacy">No account, no email — just good coffee karma.</p>
      </form>
    </Modal>
  )
}
