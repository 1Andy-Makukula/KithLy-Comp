import React, { useState, useMemo, useEffect } from 'react';
import { View, CartItem } from '../types';
import Footer from '../components/Footer';
import Button from '../components/Button';
import { FlutterwaveIcon } from '../components/icons/BrandIcons';
import { ToastType } from '../components/Toast';
import AnimatedBackButton from '../components/AnimatedBackButton';
import { StoreIcon, CarIcon, ClockIcon } from '../components/icons/NavigationIcons';
import { calculateDistance, getUserLocation } from '../services/geolocationService';
import ShopMap from '../components/ShopMap';
import { Coordinates } from '../types';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface CheckoutPageProps {
    setView: (view: View) => void;
    cart: CartItem[];
    onCheckout: (
        recipient: { name: string; email: string; phone: string },
        message: string,
        deliveryMethod: string,
        deliveryType: 'collection' | 'delivery',
        additionalDetails?: { pickupTime?: string; orderType?: 'request' | 'instant' }
    ) => void;
    showToast: (message: string, type: ToastType) => void;
}

const KITHLY_FEE_RATE = 0.05; // 5%
const PROCESSING_FEE_RATE = 0.029; // 2.9%

const CheckoutPage: React.FC<CheckoutPageProps> = ({ setView, cart, onCheckout, showToast }) => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [recipient, setRecipient] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });

    const [shopDetails, setShopDetails] = useState<any>(null);
    const [message, setMessage] = useState('');
    const [deliveryMethod, setDeliveryMethod] = useState('in-app');
    const [deliveryType, setDeliveryType] = useState<'collection' | 'delivery'>('collection');
    const [deliveryDistance, setDeliveryDistance] = useState<number>(0);
    const [deliveryLocation, setDeliveryLocation] = useState('');
    const [userCoordinates, setUserCoordinates] = useState<Coordinates | null>(null);
    const [isCalculating, setIsCalculating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const shopId = cart[0]?.product.shopId; // Assumes all items in cart are from same shop (enforced elsewhere)

    useEffect(() => {
        if (shopId) {
            fetch(`${API_BASE_URL}/shop/details.php?id=${shopId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.status === 'success') {
                        setShopDetails(data.data);
                    }
                })
                .catch(err => console.error("Failed to load shop details", err));
        }
    }, [shopId]);

    // --- Operational Logic State ---
    const [pickupTime, setPickupTime] = useState('ASAP');
    const [customPickupTime, setCustomPickupTime] = useState('');

    const isRestaurant = shopDetails?.category === 'Food';

    const handleCalculateDistance = async () => {
        setIsCalculating(true);
        try {
            const location = await getUserLocation();
            setUserCoordinates(location);
            // Mock shop coordinates if not available in API yet
            const shopCoords = { lat: -15.4167, lng: 28.2833 };

            if (location) {
                const dist = calculateDistance(shopCoords, location);
                setDeliveryDistance(Math.ceil(dist * 1.2));
                showToast("Distance calculated from your location!", "success");
            } else {
                showToast("Could not determine location. Please enter manually.", "error");
            }
        } catch (error) {
            showToast("Error calculating distance.", "error");
        }
        setIsCalculating(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setRecipient(prev => ({ ...prev, [name]: value }));
    };

    const subtotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    }, [cart]);

    const kithlyFee = subtotal * KITHLY_FEE_RATE;

    const getZoneInfo = (distance: number) => {
        if (distance <= 5) return { name: 'Zone A (Short Range)', price: 75 };
        if (distance <= 10) return { name: 'Zone B (Mid Range)', price: 120 };
        return { name: 'Zone C (Long Range)', price: 180 };
    };

    const zoneInfo = getZoneInfo(deliveryDistance);
    const deliveryFee = deliveryType === 'delivery' ? zoneInfo.price : 0;
    const processingFee = (subtotal + kithlyFee + deliveryFee) * PROCESSING_FEE_RATE;
    const total = subtotal + kithlyFee + processingFee + deliveryFee;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated || !user) {
            showToast("Please login to complete your order", "error");
            navigate('/login');
            return;
        }

        setIsSubmitting(true);

        const orderPayload = {
            buyer_id: user.id,
            shop_id: shopId,
            total_amount: total,
            items: cart.map(item => ({
                product_id: item.product.id,
                quantity: item.quantity,
                unit_price: item.product.price
            }))
        };

        try {
            const response = await fetch(`${API_BASE_URL}/orders/create.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderPayload)
            });

            const result = await response.json();

            if (result.status === 'success') {
                showToast("Order placed successfully!", "success");

                // Pass the real order data to the next screen or update app state
                // For now, we update local state via onCheckout mock just to clear cart if needed,
                // but ideally we redirect to OrderSuccessPage with the ID/data.

                // Mocking the "onCheckout" call for clearing cart in parent App
                onCheckout(
                   recipient,
                   message,
                   deliveryMethod,
                   deliveryType,
                   { pickupTime: isRestaurant ? pickupTime : undefined }
                );

                // Navigate to Success Page with real data
                // Since App.tsx manages navigation state, we might need to pass data up or use a Context/Redux store.
                // For this refactor, let's assume OrderSuccessPage can fetch by ID or we pass state via navigation.
                // But App.tsx uses `setView` for custom routing. We will use navigate from react-router.
                navigate('/order-success', { state: { order: result.data, items: cart } });

            } else {
                showToast(result.message || "Order creation failed", "error");
            }
        } catch (err) {
            showToast("Network error. Please try again.", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (cart.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-kithly-background text-center">
                <h1 className="text-2xl font-bold text-kithly-dark">Your cart is empty!</h1>
                <p className="text-gray-600 mt-2">Add some items to your cart before proceeding to checkout.</p>
                <Button variant="primary" onClick={() => setView('customerPortal')} className="mt-6">
                    Continue Shopping
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen">
            <header className="py-4 border-b">
                <div className="container mx-auto px-6 flex justify-between items-center">
                    <div className="text-2xl font-bold cursor-pointer" onClick={() => setView('landing')}>
                        <span className="gradient-text">KithLy</span>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left side: Form */}
                    <div>
                        <h1 className="text-3xl font-bold text-kithly-dark mb-2">Checkout</h1>
                        <p className="text-gray-500 mb-6">Ordering from <span className="font-bold text-kithly-primary">{shopDetails?.name || 'Loading Shop...'}</span></p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <section>
                                <h2 className="text-xl font-semibold mb-4">Recipient Information</h2>
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                                        <input type="text" id="name" name="name" value={recipient.name} onChange={handleInputChange} required className="mt-1 block w-full bg-kithly-light border-transparent rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-kithly-accent" />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                                        <input type="email" id="email" name="email" value={recipient.email} onChange={handleInputChange} required className="mt-1 block w-full bg-kithly-light border-transparent rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-kithly-accent" />
                                    </div>
                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                                        <input type="tel" id="phone" name="phone" value={recipient.phone} onChange={handleInputChange} required className="mt-1 block w-full bg-kithly-light border-transparent rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-kithly-accent" />
                                    </div>
                                </div>

                            </section>

                            {/* Restaurant: Pickup Time Selection */}
                            {isRestaurant && (
                                <section className="border-t pt-6">
                                    <h2 className="text-xl font-semibold mb-4">Pickup / Ready Time</h2>
                                    <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">When should this be ready?</label>
                                        <div className="space-y-3">
                                            <label className="flex items-center p-3 border bg-white rounded-lg cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="pickupTime"
                                                    value="ASAP"
                                                    checked={pickupTime === 'ASAP'}
                                                    onChange={(e) => setPickupTime(e.target.value)}
                                                    className="form-radio h-4 w-4 text-kithly-primary"
                                                />
                                                <span className="ml-3 text-sm font-medium text-gray-700">ASAP (30-45 mins)</span>
                                            </label>
                                            <label className="flex items-center p-3 border bg-white rounded-lg cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="pickupTime"
                                                    value="schedule"
                                                    checked={pickupTime === 'schedule'}
                                                    onChange={(e) => setPickupTime(e.target.value)}
                                                    className="form-radio h-4 w-4 text-kithly-primary"
                                                />
                                                <span className="ml-3 text-sm font-medium text-gray-700">Schedule for Later</span>
                                            </label>
                                        </div>
                                        {pickupTime === 'schedule' && (
                                            <div className="mt-3 animate-fadeIn">
                                                <input
                                                    type="time"
                                                    value={customPickupTime}
                                                    onChange={(e) => setCustomPickupTime(e.target.value)}
                                                    className="block w-full bg-white border-gray-300 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-kithly-accent"
                                                    required
                                                />
                                            </div>
                                        )}
                                    </div>
                                </section>
                            )}

                            <section className="border-t pt-6">
                                <h2 className="text-xl font-semibold mb-4">Delivery Options</h2>
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <button
                                        type="button"
                                        onClick={() => setDeliveryType('collection')}
                                        className={`p-4 border rounded-xl flex flex-col items-center justify-center transition-all ${deliveryType === 'collection'
                                            ? 'border-kithly-accent bg-orange-50 text-kithly-dark ring-1 ring-kithly-accent'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <StoreIcon className="w-8 h-8 mb-2 text-gray-700" />
                                        <span className="font-semibold">Store Pickup</span>
                                        <span className="text-xs text-gray-500 mt-1">Recipient collects at Shop</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeliveryType('delivery')}
                                        className={`p-4 border rounded-xl flex flex-col items-center justify-center transition-all ${deliveryType === 'delivery'
                                            ? 'border-kithly-accent bg-orange-50 text-kithly-dark ring-1 ring-kithly-accent'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <CarIcon className="w-8 h-8 mb-2 text-kithly-primary" />
                                        <span className="font-semibold">Doorstep Delivery</span>
                                        <span className="text-xs text-gray-500 mt-1">Premium delivery via KithLy Concierge</span>
                                    </button>
                                </div>

                                {deliveryType === 'delivery' && (
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4 animate-fadeIn">
                                        {/* Map Section */}
                                        <div className="mb-4">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Shop Location & Route
                                            </label>
                                            <ShopMap
                                                shopCoordinates={{ lat: -15.4167, lng: 28.2833 }} // Mock until DB has coords
                                                userCoordinates={userCoordinates}
                                                shopName={shopDetails?.name || 'Shop'}
                                            />
                                        </div>

                                        {/* Location Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Delivery Location
                                            </label>
                                            <input
                                                type="text"
                                                value={deliveryLocation}
                                                onChange={(e) => setDeliveryLocation(e.target.value)}
                                                className="block w-full bg-white border-gray-300 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-kithly-accent"
                                                placeholder="Paste Google Maps Link or type address"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Delivery Distance (km)
                                            </label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.1"
                                                    value={deliveryDistance}
                                                    onChange={(e) => setDeliveryDistance(parseFloat(e.target.value) || 0)}
                                                    className="block w-full bg-white border-gray-300 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-kithly-accent"
                                                    placeholder="Enter distance in km"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    onClick={handleCalculateDistance}
                                                    disabled={isCalculating}
                                                    className="whitespace-nowrap"
                                                >
                                                    {isCalculating ? 'Calculating...' : '📍 Auto-Calculate'}
                                                </Button>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2">
                                                Rate: Zone-Based Flat Fee. Auto-calculation uses your current location.
                                            </p>

                                            {/* Zone Display */}
                                            <div className="mt-3 p-3 bg-blue-50 text-blue-800 text-sm rounded-lg border border-blue-100 flex justify-between items-center">
                                                <span className="font-medium">Selected Zone:</span>
                                                <span className="font-bold">{zoneInfo.name}</span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2">
                                                Zone A (0-5km): K75 | Zone B (5-10km): K120 | Zone C (10km+): K180
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </section>

                            <section className="border-t pt-6">
                                <h2 className="text-xl font-semibold mb-4">Payment Details</h2>
                                <div className="p-4 border rounded-lg bg-kithly-light">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium">Pay securely with Flutterwave</p>
                                        <FlutterwaveIcon />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">After clicking "Pay", you would be redirected to Flutterwave to complete your purchase securely.</p>
                                </div>
                            </section>

                            <Button type="submit" variant="primary" className="w-full text-lg py-4" disabled={isSubmitting}>
                                {isSubmitting ? 'Processing...' : `Pay ZMK ${total.toFixed(2)}`}
                            </Button>
                        </form>
                    </div>

                    {/* Right side: Order Summary */}
                    <div className="lg:sticky lg:top-24 h-fit order-first lg:order-last">
                        <div className="bg-kithly-background rounded-2xl p-8 border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
                            <div className="space-y-4 max-h-64 overflow-y-auto pr-2 scrollbar-hide">
                                {cart.map(item => (
                                    <div key={item.product.id} className="flex items-center space-x-4 text-sm">
                                        <img src={item.product.image} alt={item.product.name} className="w-16 h-16 rounded-lg object-cover" />
                                        <div className="flex-grow">
                                            <p className="font-semibold text-kithly-dark">{item.product.name}</p>
                                            <p className="text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="font-semibold">ZMK {(item.product.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 pt-6 border-t space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <p className="text-gray-600">Subtotal</p>
                                    <p className="font-semibold">ZMK {subtotal.toFixed(2)}</p>
                                </div>
                                <div className="flex justify-between">
                                    <p className="text-gray-600">KithLy Fee ({KITHLY_FEE_RATE * 100}%)</p>
                                    <p className="font-semibold">ZMK {kithlyFee.toFixed(2)}</p>
                                </div>
                                {deliveryType === 'delivery' && (
                                    <div className="flex justify-between text-kithly-accent">
                                        <p>Delivery Fee ({zoneInfo.name})</p>
                                        <p className="font-semibold">ZMK {deliveryFee.toFixed(2)}</p>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <p className="text-gray-600">Processing Fee (~{PROCESSING_FEE_RATE * 100}%)</p>
                                    <p className="font-semibold">ZMK {processingFee.toFixed(2)}</p>
                                </div>
                                <div className="flex justify-between items-center pt-4 mt-2 border-t">
                                    <p className="text-lg font-bold text-kithly-dark">Total</p>
                                    <p className="text-2xl font-bold gradient-text">ZMK {total.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main >

            <div className="fixed bottom-4 left-4 md:bottom-8 md:left-8 z-50">
                <AnimatedBackButton onClick={() => setView('shopView')} label="Back to Shop" className="shadow-xl shadow-orange-900/10" />
            </div>

            <Footer setView={setView} />
        </div >
    );
};

export default CheckoutPage;
