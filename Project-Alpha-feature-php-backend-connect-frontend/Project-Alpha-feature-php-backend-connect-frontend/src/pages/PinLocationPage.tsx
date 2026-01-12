import React, { useState } from 'react';

// Stub component - Map-based location pinning removed for pickup-only MVP
interface PinLocationPageProps {
  setView: (view: string) => void;
  orderId?: string;
  onUpdateOrder?: (updates: any) => void;
}

const PinLocationPage: React.FC<PinLocationPageProps> = ({ setView, orderId, onUpdateOrder }) => {
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = () => {
    if (onUpdateOrder && orderId) {
      onUpdateOrder({
        deliveryAddress: address,
        deliveryNotes: notes,
        recipientPhone: phone,
      });
    }
    setView('customerOrders');
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h2>📍 Delivery Location Information</h2>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Note: Map-based location pinning is disabled for the pickup-only MVP.
      </p>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Delivery Address:
        </label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter your delivery address..."
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '6px',
            border: '1px solid #ddd',
            minHeight: '80px',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Phone Number:
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter your phone number..."
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '6px',
            border: '1px solid #ddd',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Delivery Notes (Optional):
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any special instructions? (e.g., 'Green gate, behind school')"
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '6px',
            border: '1px solid #ddd',
            minHeight: '60px',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={handleSubmit}
          disabled={!address || !phone}
          style={{
            flex: 1,
            padding: '14px',
            backgroundColor: address && phone ? '#4CAF50' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: address && phone ? 'pointer' : 'not-allowed'
          }}
        >
          Confirm Location
        </button>
        <button
          onClick={() => setView('customerOrders')}
          style={{
            padding: '14px 24px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
      </div>

      <p style={{ marginTop: '20px', fontSize: '12px', color: '#999', textAlign: 'center' }}>
        For pickup-only orders, this step may not be required.
      </p>
    </div>
  );
};

export default PinLocationPage;
