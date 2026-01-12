import React from 'react';

// Stub component - Map functionality removed for pickup-only MVP
interface ShopMapProps {
  shopCoordinates: { lat: number; lng: number };
  userCoordinates?: { lat: number; lng: number };
  shopName: string;
}

const ShopMap: React.FC<ShopMapProps> = ({ shopName }) => {
  return (
    <div style={{
      width: '100%',
      height: '400px',
      backgroundColor: '#f0f0f0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '8px',
      border: '1px solid #ddd'
    }}>
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <p style={{ fontSize: '18px', color: '#666' }}>
          📍 Shop Location: {shopName}
        </p>
        <p style={{ fontSize: '14px', color: '#999', marginTop: '10px' }}>
          Map view disabled for pickup-only MVP
        </p>
      </div>
    </div>
  );
};

export default ShopMap;
