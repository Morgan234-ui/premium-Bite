'use client'
import React, { useState, useRef } from 'react'

export default function Order() {
  const [toast, setToast] = useState({ visible: false, message: '', type: '' })
  const [loading, setLoading] = useState(false)
  const formRef = useRef(null)

  function showToast(message, type = 'success', timeout = 3500) {
    setToast({ visible: true, message, type })
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), timeout)
  }

  function getFormValues(form) {
    const fd = new FormData(form)
    return {
      name: (fd.get('name') || form.querySelector('#name')?.value || '').toString(),
      phone: (fd.get('phone') || form.querySelector('#phone')?.value || '').toString(),
      email: (fd.get('email') || form.querySelector('#email')?.value || '').toString(),
      food: (fd.get('food') || form.querySelector('#food')?.value || '').toString(),
      location: (fd.get('location') || form.querySelector('#location')?.value || '').toString(),
      instructions: (fd.get('instructions') || form.querySelector('#instructions')?.value || '').toString(),
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const form = formRef.current || e.target
    const data = getFormValues(form)

    if (!data.name || !data.phone || !data.email || !data.food || !data.location) {
      showToast('Please fill in all required fields.', 'error')
      return
    }

    setLoading(true)
    showToast('Sending your order...', 'success', 2000)

    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const payload = await res.json()
      if (res.ok) {
        showToast(payload.message || 'Order submitted successfully!', 'success')
        form.reset()
      } else {
        showToast(payload.message || 'Failed to submit order.', 'error')
      }
    } catch (err) {
      console.error('Order submit error:', err)
      showToast('Network error. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <React.Fragment>
      <section id="order">
        <div className="section-container">
          <h2 className="section-title">Place Your Order</h2>
          <p className="section-subtitle">Complete the form below and we'll deliver your meal</p>

          <form className="order-form" id="orderForm" ref={formRef} onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input name="name" type="text" id="name" placeholder="Enter your full name" required />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input name="phone" type="tel" id="phone" placeholder="Enter your phone number (e.g., +234xxxxxxxxxx)" required />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input name="email" type="email" id="email" placeholder="Enter your email address" required />
            </div>

            <div className="form-group">
              <label htmlFor="food">Select Food Item</label>
              <select name="food" id="food" required>
                <option value="">Choose your favorite meal</option>
                <option value="Mouth Watering Noodles - ₦3,500">Mouth Watering Noodles - ₦3,500</option>
                <option value="Chicken Shawarma - ₦3,000">Chicken Shawarma - ₦3,000</option>
                <option value="Turkey Shawarma - ₦10,000">Turkey Shawarma - ₦10,000</option>
                <option value="Chicken & Sausage Shawarma - ₦3,500">Chicken & Sausage Shawarma - ₦3,500</option>
                <option value="Beef Shawarma - ₦4,500">Beef Shawarma - ₦4,500</option>
                <option value="Grilled plantain - ₦7,500">Grilled plantain - ₦7,500</option>
                <option value="Vegetable Soup - ₦7,500">Vegetable Soup - ₦7,500</option>
                <option value="Native Ugba & Cocoyam - ₦7,500">Native Ugba & Cocoyam - ₦7,500</option>
                <option value="Delicious Okpa - ₦2,000">Delicious Okpa - ₦2,000</option>
                <option value="Stir-Fried Noodles - ₦3,500">Stir-Fried Noodles - ₦3,500</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Delivery Location</label>
              <textarea name="location" id="location" placeholder="Enter your full delivery address" required></textarea>
            </div>

            <div className="form-group">
              <label htmlFor="instructions">Special Instructions (Optional)</label>
              <textarea name="instructions" id="instructions" placeholder="Any special requests or allergies?"></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? (
                <span className="btn-spinner"><span className="spinner" aria-hidden="true"></span> Sending</span>
              ) : (
                'Submit Order'
              )}
            </button>

            <p id="message" className="message"></p>
          </form>

          <div role="status" aria-live="polite" className={`toast ${toast.visible ? 'show' : ''} ${toast.type || ''}`}>
            {toast.message}
          </div>
        </div>
      </section>
    </React.Fragment>
  )
}