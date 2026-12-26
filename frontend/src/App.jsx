import { useEffect, useMemo, useState } from "react";
import { api, connectOrderSocket } from "./api";
import "./App.css";

const HOTEL_UPI_ID = "bharathkk30@okaxis";
const HOTEL_NAME = "SpiceRoute Kitchen";

const PORTIONS = [
  { label: "Regular", extra: 0 },
  { label: "Full / Large", extra: 60 },
];

const SPICE_LEVELS = ["Mild", "Medium", "Spicy"];

const ADD_ONS = [
  { id: "raita", label: "Extra Raita", price: 30 },
  { id: "egg", label: "Boiled Egg", price: 20 },
  { id: "naan", label: "Butter Naan", price: 45 },
  { id: "drink", label: "Cold Drink", price: 40 },
];

const ORDER_STEPS = [
  { key: "PLACED", label: "Placed" },
  { key: "PREPARING", label: "Preparing" },
  { key: "READY_FOR_PICKUP", label: "Ready" },
  { key: "OUT_FOR_DELIVERY", label: "On the Way" },
  { key: "DELIVERED", label: "Delivered" },
];

const HERO_SLIDES = [
  {
    title: "Royal Hyderabadi Biryani",
    subtitle: "Slow-cooked aromatic basmati & tender spice",
    img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900&q=85",
  },
  {
    title: "Signature Butter Chicken",
    subtitle: "Velvety tomato-butter gravy served hot",
    img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=900&q=85",
  },
  {
    title: "Char-Grilled Paneer Tikka",
    subtitle: "Smoky tandoor spices with mint chutney",
    img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=900&q=85",
  },
  {
    title: "Crispy Chicken 65",
    subtitle: "South Indian favorite tossed with curry leaves",
    img: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=900&q=85",
  },
];

const CAT_IMAGES = {
  All: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&q=80",
  Starters: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200&q=80",
  "Biryani & Rice": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&q=80",
  "Main Course": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=200&q=80",
  Breads: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=200&q=80",
  Beverages: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&q=80",
  Desserts: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=200&q=80",
};

function getDishImage(item) {
  if (item.imageUrl && item.imageUrl.trim() !== "") {
    return item.imageUrl.trim();
  }
  const n = (item.name || "").toLowerCase();

  if (n.includes("chicken biryani") || n.includes("dum biryani"))
    return "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=85";
  if (n.includes("mutton biryani"))
    return "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&q=85";
  if (n.includes("veg biryani") || n.includes("pulao"))
    return "https://images.unsplash.com/photo-1642821373181-696a54913e93?w=600&q=85";
  if (n.includes("egg fried rice") || n.includes("chicken fried rice"))
    return "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=85";
  if (n.includes("fried rice") || n.includes("jeera rice") || n.includes("rice"))
    return "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=85";

  if (n.includes("chicken 65") || n.includes("lollipop") || n.includes("pepper chicken"))
    return "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&q=85";
  if (n.includes("gobi") || n.includes("cauliflower") || n.includes("manchurian"))
    return "https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?w=600&q=85";
  if (n.includes("paneer tikka"))
    return "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=85";
  if (n.includes("samosa") || n.includes("pakoda") || n.includes("bajji"))
    return "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80";
  if (n.includes("tandoori") || n.includes("tikka") || n.includes("kebab"))
    return "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=85";

  if (n.includes("butter chicken"))
    return "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=85";
  if (n.includes("paneer butter") || n.includes("kadai paneer") || n.includes("palak paneer") || n.includes("paneer"))
    return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=85";
  if (n.includes("chicken curry") || n.includes("chicken masala") || n.includes("chettinad"))
    return "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=85";
  if (n.includes("dal") || n.includes("sambar"))
    return "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=85";
  if (n.includes("noodles"))
    return "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=85";

  if (n.includes("dosa"))
    return "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=85";
  if (n.includes("idli") || n.includes("vada"))
    return "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=85";
  if (n.includes("naan") || n.includes("roti") || n.includes("parotta") || n.includes("chapathi") || n.includes("kulcha"))
    return "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&q=85";

  if (n.includes("mango lassi") || n.includes("lassi") || n.includes("milkshake"))
    return "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=85";
  if (n.includes("lime") || n.includes("mojito") || n.includes("juice") || n.includes("soda"))
    return "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=85";
  if (n.includes("coffee") || n.includes("chai") || n.includes("tea"))
    return "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600&q=85";

  if (n.includes("gulab jamun") || n.includes("jamun"))
    return "https://images.unsplash.com/photo-1598449356475-b9f71db7d847?w=600&q=85";
  if (n.includes("ice cream") || n.includes("brownie") || n.includes("cake") || n.includes("dessert"))
    return "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=85";

  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=85";
}

function isVegDish(item) {
  const n = (item.name || "").toLowerCase();
  return !(
    n.includes("chicken") ||
    n.includes("mutton") ||
    n.includes("fish") ||
    n.includes("egg") ||
    n.includes("prawn")
  );
}

function isCustomizable(item) {
  const cat = (item.category || "").toLowerCase();
  return !(
    cat.includes("beverage") ||
    cat.includes("drink") ||
    cat.includes("juice") ||
    cat.includes("dessert") ||
    cat.includes("sweet") ||
    cat.includes("bread")
  );
}

function playNotificationChime(freqStart = 880, freqEnd = 1174.66) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // ignore audio block
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("restaurant_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  });
  const [authError, setAuthError] = useState("");

  const [slideIdx, setSlideIdx] = useState(0);
  const [menu, setMenu] = useState([]);
  const [allMenu, setAllMenu] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [address, setAddress] = useState("12 Main Street");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [utrNumber, setUtrNumber] = useState("");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [orders, setOrders] = useState([]);
  const [riders, setRiders] = useState([]);
  const [newDish, setNewDish] = useState({
    name: "",
    description: "",
    price: "",
    category: "Main Course",
    imageUrl: "",
  });
  const [orderFilter, setOrderFilter] = useState("ACTIVE");
  const [editingDishId, setEditingDishId] = useState(null);
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [orderRatings, setOrderRatings] = useState(() => {
    const saved = localStorage.getItem("spiceroute_ratings");
    return saved ? JSON.parse(saved) : {};
  });
  const [storeOpen, setStoreOpen] = useState(() => {
    const saved = localStorage.getItem("spiceroute_store_open");
    return saved === null ? true : JSON.parse(saved);
  });
  const [customerOrderFilter, setCustomerOrderFilter] = useState("ACTIVE");
  const [savedAddresses, setSavedAddresses] = useState(() => {
    const saved = localStorage.getItem("spiceroute_addresses");
    return saved
      ? JSON.parse(saved)
      : [{ label: "Home", text: "12 Main Street" }];
  });
  const [newAddrLabel, setNewAddrLabel] = useState("Work");

  // Customization modal state
  const [customizingItem, setCustomizingItem] = useState(null);
  const [selectedPortion, setSelectedPortion] = useState(PORTIONS[0]);
  const [selectedSpice, setSelectedSpice] = useState("Medium");
  const [selectedAddOns, setSelectedAddOns] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const saveCurrentAddress = () => {
    const trimmed = address.trim();
    if (!trimmed) return;
    const label = newAddrLabel.trim() || "Other";
    const updated = [
      ...savedAddresses.filter((a) => a.label.toLowerCase() !== label.toLowerCase()),
      { label, text: trimmed },
    ];
    setSavedAddresses(updated);
    localStorage.setItem("spiceroute_addresses", JSON.stringify(updated));
    showToast("Saved address as " + label);
  };

  const toggleStoreStatus = () => {
    const next = !storeOpen;
    setStoreOpen(next);
    localStorage.setItem("spiceroute_store_open", JSON.stringify(next));
    showToast(next ? "Store is now OPEN for orders!" : "Store is now CLOSED");
  };

  const reorderOrder = (order) => {
    if (!order.items || order.items.length === 0) return;
    const restored = order.items
      .filter((it) => it.menuItem)
      .map((it) => ({
        cartKey: String(it.menuItem.id),
        menuItemId: it.menuItem.id,
        name: it.menuItem.name,
        price: it.menuItem.price,
        quantity: it.quantity,
        customLabel: "",
      }));
    if (restored.length === 0) {
      showToast("Those dishes are no longer on the menu");
      return;
    }
    setCart(restored);
    setShowOrders(false);
    setCartOpen(true);
    showToast("Order #" + order.id + " loaded into your cart!");
  };

  const rateOrder = async (orderId, stars) => {
    try {
      await api.patch("/orders/" + orderId + "/rating?rating=" + stars);
    } catch {
      // Fall back to local state if backend endpoint isn't restarted yet
    }
    const updated = { ...orderRatings, [orderId]: stars };
    setOrderRatings(updated);
    localStorage.setItem("spiceroute_ratings", JSON.stringify(updated));
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, rating: stars } : o))
    );
    showToast("Thanks for rating Order #" + orderId + " (" + stars + "★)!");
  };

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.address) setAddress(currentUser.address);

    api.get("/menu").then((res) => setMenu(res.data)).catch(console.error);
    api.get("/menu/all").then((res) => setAllMenu(res.data)).catch(console.error);
    api.get("/orders").then((res) => setOrders(res.data)).catch(console.error);
    api.get("/users/riders").then((res) => setRiders(res.data)).catch(console.error);

    const client = connectOrderSocket("/topic/orders", (updatedOrder) => {
      setOrders((prev) => {
        const oldOrder = prev.find((o) => o.id === updatedOrder.id);
        if (oldOrder) {
          if (
            currentUser.role === "CUSTOMER" &&
            updatedOrder.customer &&
            updatedOrder.customer.id === currentUser.id &&
            oldOrder.status !== updatedOrder.status
          ) {
            playNotificationChime(660, 990);
            showToast(
              "Order #" +
                updatedOrder.id +
                " is now " +
                updatedOrder.status.replace(/_/g, " ")
            );
          }
          return prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o));
        }
        if (currentUser.role === "KITCHEN_ADMIN") playNotificationChime(880, 1174.66);
        return [updatedOrder, ...prev];
      });
    });

    return () => client.deactivate();
  }, [currentUser]);

  const categories = useMemo(
    () => ["All", ...new Set(menu.map((m) => m.category || "Main Course"))],
    [menu]
  );

  const filteredMenu = useMemo(
    () =>
      menu.filter((item) => {
        const matchesCat =
          activeCategory === "All" || item.category === activeCategory;
        const matchesVeg = !vegOnly || isVegDish(item);
        const matchesSearch =
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          (item.description || "").toLowerCase().includes(search.toLowerCase());
        return matchesCat && matchesVeg && matchesSearch;
      }),
    [menu, activeCategory, vegOnly, search]
  );

  const topDishes = useMemo(() => {
    const counts = {};
    orders
      .filter((o) => o.status !== "CANCELLED")
      .forEach((o) => {
        (o.items || []).forEach((it) => {
          const name = it.menuItem?.name || "Item";
          counts[name] = (counts[name] || 0) + it.quantity;
        });
      });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [orders]);

  const avgRating = useMemo(() => {
    const rated = orders
      .map((o) => o.rating || orderRatings[o.id])
      .filter((r) => typeof r === "number" && r >= 1 && r <= 5);
    if (rated.length === 0) return null;
    return (rated.reduce((s, r) => s + r, 0) / rated.length).toFixed(1);
  }, [orders, orderRatings]);

  const totalQty = cart.reduce((s, c) => s + c.quantity, 0);
  const itemTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const taxes = Math.round(itemTotal * 0.05);
  const grandTotal = Math.max(0, itemTotal + taxes - discount);

  const upiPayUrl =
    "upi://pay?pa=" +
    HOTEL_UPI_ID +
    "&pn=" +
    encodeURIComponent(HOTEL_NAME) +
    "&am=" +
    grandTotal +
    "&cu=INR&tn=" +
    encodeURIComponent("SpiceRoute Order");

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "FIRST50" && itemTotal >= 200) {
      setDiscount(50);
      showToast("FIRST50 applied! Saved ₹50");
    } else {
      setDiscount(0);
      showToast("Use FIRST50 on orders above ₹200");
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const endpoint = isRegister ? "/users/register" : "/users/login";
      const payload = isRegister
        ? { ...authForm, role: "CUSTOMER" }
        : { email: authForm.email, password: authForm.password };
      const res = await api.post(endpoint, payload);
      localStorage.setItem("restaurant_user", JSON.stringify(res.data));
      setCurrentUser(res.data);
    } catch (err) {
      setAuthError(err.response?.data?.error || "Authentication failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("restaurant_user");
    setCurrentUser(null);
    setCart([]);
    setCartOpen(false);
  };

  const addSimpleToCart = (item) => {
    if (!storeOpen) {
      showToast("Kitchen is currently closed");
      return;
    }
    const cartKey = String(item.id);
    setCart((prev) => {
      const found = prev.find((c) => c.cartKey === cartKey);
      if (found) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          cartKey,
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          customLabel: "",
        },
      ];
    });
    showToast("Added " + item.name);
  };

  const openCustomizeModal = (item) => {
    if (!storeOpen) {
      showToast("Kitchen is currently closed");
      return;
    }
    setCustomizingItem(item);
    setSelectedPortion(PORTIONS[0]);
    setSelectedSpice("Medium");
    setSelectedAddOns([]);
  };

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addOn.id)
        ? prev.filter((a) => a.id !== addOn.id)
        : [...prev, addOn]
    );
  };

  const confirmAddCustomized = () => {
    if (!customizingItem) return;
    const addOnTotal = selectedAddOns.reduce((s, a) => s + a.price, 0);
    const unitPrice = customizingItem.price + selectedPortion.extra + addOnTotal;
    const details = [
      selectedPortion.label,
      selectedSpice + " Spice",
      ...selectedAddOns.map((a) => "+" + a.label),
    ].join(", ");
    const cartKey = customizingItem.id + "|" + details;

    setCart((prev) => {
      const found = prev.find((c) => c.cartKey === cartKey);
      if (found) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          cartKey,
          menuItemId: customizingItem.id,
          name: customizingItem.name,
          price: unitPrice,
          quantity: 1,
          customLabel: details,
        },
      ];
    });
    showToast("Added " + customizingItem.name);
    setCustomizingItem(null);
  };

  const updateCartQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
    showToast("Item removed from cart");
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setCoupon("");
    setNote("");
    setUtrNumber("");
    setCartOpen(false);
    showToast("Cart cleared");
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;
    const customNotes = cart
      .filter((c) => c.customLabel)
      .map((c) => c.name + ": " + c.customLabel)
      .join(" | ");
    const combinedNote = [note.trim(), customNotes].filter(Boolean).join(" | ");

    const paymentLabel =
      paymentMethod === "UPI"
        ? utrNumber.trim()
          ? "UPI - VERIFY ON SOUNDBOX | UTR: " + utrNumber.trim()
          : "UPI - VERIFY ON SOUNDBOX"
        : "COD";

    await api.post("/orders", {
      customerId: currentUser.id,
      deliveryAddress: combinedNote
        ? address + " (Note: " + combinedNote + " | " + paymentLabel + ")"
        : address + " (" + paymentLabel + ")",
      items: cart.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
    });
    setCart([]);
    setDiscount(0);
    setCoupon("");
    setNote("");
    setUtrNumber("");
    setCartOpen(false);
    setShowOrders(true);
    showToast("Order placed! Track it live.");
  };

  const handlePlaceOrderClick = () => {
    if (cart.length === 0) return;
    if (paymentMethod === "UPI") {
      setShowUpiModal(true);
      return;
    }
    placeOrder();
  };

  const confirmUpiPayment = async () => {
    setShowUpiModal(false);
    await placeOrder();
  };

  const cancelOrder = async (orderId) => {
    await api.patch("/orders/" + orderId + "/status?status=CANCELLED");
    showToast("Order #" + orderId + " cancelled");
  };

  const updateOrderStatus = (orderId, newStatus) =>
    api.patch("/orders/" + orderId + "/status?status=" + newStatus);

  const assignRider = (orderId, riderId) =>
    riderId &&
    api.patch("/orders/" + orderId + "/assign-rider?riderId=" + riderId);

  const startEditDish = (item) => {
    setEditingDishId(item.id);
    setNewDish({
      name: item.name,
      description: item.description || "",
      price: item.price,
      category: item.category || "Main Course",
      imageUrl: item.imageUrl || "",
    });
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    if (!newDish.name || !newDish.price) return;
    const payload = {
      ...newDish,
      price: parseFloat(newDish.price),
      imageUrl: newDish.imageUrl?.trim() || null,
      available: true,
    };
    if (editingDishId) {
      await api.put("/menu/" + editingDishId, payload);
      setEditingDishId(null);
      showToast("Dish updated!");
    } else {
      await api.post("/menu", payload);
      showToast("Dish added!");
    }
    setNewDish({
      name: "",
      description: "",
      price: "",
      category: "Main Course",
      imageUrl: "",
    });
    const [availRes, allRes] = await Promise.all([
      api.get("/menu"),
      api.get("/menu/all"),
    ]);
    setMenu(availRes.data);
    setAllMenu(allRes.data);
  };

  const toggleDishAvailability = async (id, currentStatus) => {
    await api.patch("/menu/" + id + "/availability?available=" + !currentStatus);
    const [availRes, allRes] = await Promise.all([
      api.get("/menu"),
      api.get("/menu/all"),
    ]);
    setMenu(availRes.data);
    setAllMenu(allRes.data);
  };

  const deleteDish = async (id) => {
    await api.delete("/menu/" + id);
    const [availRes, allRes] = await Promise.all([
      api.get("/menu"),
      api.get("/menu/all"),
    ]);
    setMenu(availRes.data);
    setAllMenu(allRes.data);
    showToast("Dish removed");
  };

  const renderOrderItems = (items) =>
    items && items.length > 0 ? (
      <div style={{ fontSize: 13, color: "#fff", margin: "6px 0", fontWeight: 600 }}>
        {items
          .map((it) => it.quantity + " x " + (it.menuItem?.name || "Item"))
          .join("  •  ")}
      </div>
    ) : null;

  const renderTracker = (status) => {
    if (status === "CANCELLED") {
      return (
        <div style={{ marginTop: 12, fontSize: 13, fontWeight: 700, color: "#f87171" }}>
          This order was cancelled.
        </div>
      );
    }
    const activeIdx = ORDER_STEPS.findIndex((s) => s.key === status);
    return (
      <div className="tracker">
        {ORDER_STEPS.map((step, idx) => (
          <div key={step.key} className={"t-step " + (idx <= activeIdx ? "done" : "")}>
            <div className="t-dot">{idx <= activeIdx ? "✓" : idx + 1}</div>
            <span>{step.label}</span>
          </div>
        ))}
      </div>
    );
  };

  if (!currentUser) {
    return (
      <div className="auth-bg">
        <div className="auth-card">
          <div className="brand" style={{ justifyContent: "center", marginBottom: 6 }}>
            <div className="brand-mark">S</div>
            <span>SpiceRoute</span>
          </div>
          <p style={{ textAlign: "center", margin: "0 0 22px", fontSize: 14, color: "#94a3b8" }}>
            {isRegister
              ? "Create your account to order fresh"
              : "Sign in to order directly from our kitchen"}
          </p>
          <form onSubmit={handleAuthSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {isRegister && (
              <>
                <input
                  className="input"
                  placeholder="Full name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  required
                />
                <input
                  className="input"
                  placeholder="Phone number"
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Delivery address"
                  value={authForm.address}
                  onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}
                />
              </>
            )}
            <input
              className="input"
              type="email"
              placeholder="Email address"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            {authError && (
              <div style={{ color: "#ff6b81", fontSize: 13, fontWeight: 600 }}>
                {authError}
              </div>
            )}
            <button type="submit" className="btn-grad">
              {isRegister ? "Create Account" : "Sign In"}
            </button>
          </form>
          <p style={{ marginTop: 18, fontSize: 13, textAlign: "center", color: "#94a3b8" }}>
            {isRegister ? "Already have an account? " : "New customer? "}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setAuthError("");
              }}
              style={{
                background: "none",
                border: "none",
                color: "#ff7b00",
                fontWeight: 800,
                cursor: "pointer",
                padding: 0,
              }}
            >
              {isRegister ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  const myCustomerOrders = orders.filter(
    (o) => o.customer && o.customer.id === currentUser.id
  );
  const filteredCustomerOrders = myCustomerOrders.filter((o) => {
    if (customerOrderFilter === "ALL") return true;
    if (customerOrderFilter === "ACTIVE")
      return o.status !== "DELIVERED" && o.status !== "CANCELLED";
    return o.status === customerOrderFilter;
  });

  const myRiderOrders = orders.filter(
    (o) =>
      o.deliveryRider &&
      o.deliveryRider.id === currentUser.id &&
      o.status !== "DELIVERED" &&
      o.status !== "CANCELLED"
  );
  const pendingCount = orders.filter(
    (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((s, o) => s + (o.totalAmount || 0), 0);

  const todayStr = new Date().toDateString();
  const todaysOrders = orders.filter(
    (o) =>
      o.status !== "CANCELLED" &&
      (!o.createdAt || new Date(o.createdAt).toDateString() === todayStr)
  );
  const todayRevenue = todaysOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  const activeSlide = HERO_SLIDES[slideIdx];

  const filteredAdminOrders = orders.filter((o) => {
    if (orderFilter === "ALL") return true;
    if (orderFilter === "ACTIVE")
      return o.status !== "DELIVERED" && o.status !== "CANCELLED";
    return o.status === orderFilter;
  });

  const customTotalPrice = customizingItem
    ? customizingItem.price +
      selectedPortion.extra +
      selectedAddOns.reduce((s, a) => s + a.price, 0)
    : 0;

  return (
    <div>
      {toast && <div className="toast">{toast}</div>}

      <header className="navbar">
        <div className="navbar-inner">
          <div className="nav-left">
            <div className="brand">
              <div className="brand-mark">S</div>
              <span>SpiceRoute</span>
            </div>
            <button className="loc-pill" onClick={() => setShowOrders(false)}>
              <span>Deliver to</span> <strong>{address}</strong>
            </button>
          </div>
          <div className="nav-right">
            {currentUser.role === "CUSTOMER" && (
              <button className="nav-tab" onClick={() => setShowOrders(!showOrders)}>
                {showOrders ? "← Menu" : "Orders (" + myCustomerOrders.length + ")"}
              </button>
            )}
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
              {currentUser.name}
            </span>
            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {currentUser.role === "CUSTOMER" && !showOrders && (
          <>
            <section className="hero-split">
              <div>
                <div className="hero-tags">
                  <span
                    className="glass-tag live"
                    style={
                      !storeOpen
                        ? {
                            background: "rgba(239, 68, 68, 0.2)",
                            borderColor: "rgba(239, 68, 68, 0.5)",
                            color: "#f87171",
                          }
                        : undefined
                    }
                  >
                    {storeOpen ? "● OPEN NOW" : "● CLOSED RIGHT NOW"}
                  </span>
                  <span className="glass-tag">FREE PRIVATE DELIVERY</span>
                  <span className="glass-tag">ZERO COMMISSION</span>
                </div>
                <h1>SpiceRoute Kitchen</h1>
                <p>
                  Authentic South & North Indian • Biryani • Prepared fresh and
                  delivered straight to your door by our own riders.
                </p>
                <div className="hero-stats">
                  <div className="hero-stat-pill">
                    <strong>{avgRating ? avgRating + " ★" : "4.6 ★"}</strong>
                    <span>{avgRating ? "Live Rating" : "1.2K Reviews"}</span>
                  </div>
                  <div className="hero-stat-pill">
                    <strong>25 min</strong>
                    <span>Delivery</span>
                  </div>
                  <div className="hero-stat-pill">
                    <strong>₹0</strong>
                    <span>Delivery Fee</span>
                  </div>
                </div>
              </div>

              <div className="hero-slider">
                {HERO_SLIDES.map((s, idx) => (
                  <img
                    key={s.title}
                    src={s.img}
                    alt={s.title}
                    className={"hero-slide-img " + (idx === slideIdx ? "active" : "")}
                  />
                ))}
                <div className="hero-slide-caption">
                  <div>
                    <strong>{activeSlide.title}</strong>
                    <span>{activeSlide.subtitle}</span>
                  </div>
                  <div className="slider-dots">
                    {HERO_SLIDES.map((s, idx) => (
                      <button
                        key={s.title}
                        className={"s-dot " + (idx === slideIdx ? "active" : "")}
                        onClick={() => setSlideIdx(idx)}
                        aria-label={"Show " + s.title}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {!storeOpen && (
              <div className="closed-banner">
                Kitchen is currently closed and not accepting new orders. You can still browse the menu!
              </div>
            )}

            <div className="section-head">
              <h2>What's on your mind?</h2>
            </div>
            <div className="cat-strip">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={"cat-item " + (activeCategory === cat ? "active" : "")}
                  onClick={() => setActiveCategory(cat)}
                >
                  <div className="cat-ring">
                    <img src={CAT_IMAGES[cat] || CAT_IMAGES.All} alt={cat} />
                  </div>
                  <span>{cat}</span>
                </button>
              ))}
            </div>

            <div className="promo-grid">
              <div className="promo-card">
                <div className="promo-icon">%</div>
                <div>
                  <strong>FLAT ₹50 OFF</strong>
                  <span>Use code FIRST50 above ₹200</span>
                </div>
              </div>
              <div className="promo-card">
                <div className="promo-icon">₹</div>
                <div>
                  <strong>Zero Platform Fee</strong>
                  <span>Pay direct restaurant menu prices</span>
                </div>
              </div>
              <div className="promo-card">
                <div className="promo-icon">⚡</div>
                <div>
                  <strong>Private Fleet</strong>
                  <span>Live tracking with our own riders</span>
                </div>
              </div>
            </div>

            <div className="search-bar-wrap">
              <input
                className="search-input"
                placeholder="Search for Biryani, Paneer, Chicken 65, Naan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                className={"veg-btn " + (vegOnly ? "active" : "")}
                onClick={() => setVegOnly(!vegOnly)}
              >
                <span className="veg-dot veg" /> Pure Veg
              </button>
            </div>

            <div className="section-head">
              <h2>
                {activeCategory === "All" ? "Popular Dishes" : activeCategory} (
                {filteredMenu.length})
              </h2>
            </div>

            <div className="dish-grid">
              {filteredMenu.map((item, idx) => {
                const countInCart = cart
                  .filter((c) => c.menuItemId === item.id)
                  .reduce((s, c) => s + c.quantity, 0);
                const veg = isVegDish(item);
                const canCustomize = isCustomizable(item);
                return (
                  <article key={item.id} className="dish-card">
                    <div className="dish-img-wrap">
                      <img src={getDishImage(item)} alt={item.name} />
                      <div className="img-badge-left">
                        <span className={"veg-dot " + (veg ? "veg" : "")} />
                        <span>{idx < 3 ? "Bestseller" : veg ? "Veg" : "Non-Veg"}</span>
                      </div>
                      <div className="img-badge-right">
                        ★ {(4.2 + (item.id % 7) * 0.1).toFixed(1)}
                      </div>
                    </div>
                    <div className="dish-body">
                      <div className="dish-cat-label">{item.category || "Special"}</div>
                      <h3 className="dish-title">{item.name}</h3>
                      <p className="dish-desc">
                        {item.description ||
                          "Freshly prepared to order with aromatic house spices."}
                      </p>
                      <div className="dish-footer">
                        <div>
                          <span className="dish-price">₹{item.price}</span>
                          {countInCart > 0 && (
                            <span style={{ fontSize: 11, color: "#34d399", marginLeft: 8, fontWeight: 700 }}>
                              {countInCart} in cart
                            </span>
                          )}
                        </div>
                        <button
                          className="btn-add"
                          disabled={!storeOpen}
                          style={
                            !storeOpen
                              ? { opacity: 0.45, cursor: "not-allowed" }
                              : undefined
                          }
                          onClick={() =>
                            canCustomize
                              ? openCustomizeModal(item)
                              : addSimpleToCart(item)
                          }
                        >
                          {!storeOpen
                            ? "Closed"
                            : canCustomize
                            ? "+ Customize"
                            : "+ Add"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {currentUser.role === "CUSTOMER" && showOrders && (
          <div style={{ maxWidth: 820, margin: "0 auto" }}>
            <div className="section-head">
              <h2>My Live Orders</h2>
            </div>

            <div className="filter-tabs">
              {["ACTIVE", "DELIVERED", "ALL"].map((tab) => (
                <button
                  key={tab}
                  className={
                    "filter-tab " + (customerOrderFilter === tab ? "active" : "")
                  }
                  onClick={() => setCustomerOrderFilter(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {filteredCustomerOrders.length === 0 ? (
              <div className="order-card" style={{ color: "#94a3b8" }}>
                No orders in this filter.
              </div>
            ) : (
              filteredCustomerOrders.map((order) => {
                const currentRating = order.rating || orderRatings[order.id] || 0;
                return (
                  <div key={order.id} className="order-card">
                    <div className="order-head">
                      <strong>
                        Order #{order.id} • ₹{order.totalAmount}
                      </strong>
                      <span className={"status-pill s-" + order.status}>
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    {renderOrderItems(order.items)}
                    <div className="order-meta">
                      {order.createdAt
                        ? "Ordered at " +
                          new Date(order.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Placed today"}
                      {order.status !== "DELIVERED" && order.status !== "CANCELLED"
                        ? "  •  Est. delivery: ~25 mins"
                        : ""}
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>
                      Delivering to: {order.deliveryAddress}
                      {order.deliveryRider && (
                        <>
                          {" "}
                          - Rider:{" "}
                          <strong style={{ color: "#fff" }}>
                            {order.deliveryRider.name}
                          </strong>{" "}
                          ({order.deliveryRider.phone})
                        </>
                      )}
                    </div>
                    {renderTracker(order.status)}

                    {order.deliveryRider &&
                      order.status !== "DELIVERED" &&
                      order.status !== "CANCELLED" && (
                        <div className="action-row">
                          {order.deliveryRider.phone && (
                            <a href={"tel:" + order.deliveryRider.phone} className="action-link">
                              Call Rider
                            </a>
                          )}
                          {order.deliveryRider.phone && (
                            <a
                              href={
                                "https://wa.me/91" +
                                order.deliveryRider.phone.replace(/\D/g, "") +
                                "?text=" +
                                encodeURIComponent(
                                  "Hi, checking on my SpiceRoute Order #" + order.id
                                )
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="action-link whatsapp"
                            >
                              WhatsApp Rider
                            </a>
                          )}
                        </div>
                      )}

                    {order.status === "PLACED" && (
                      <button
                        className="logout-btn"
                        style={{ marginTop: 14, borderColor: "#ef4444", color: "#f87171" }}
                        onClick={() => cancelOrder(order.id)}
                      >
                        Cancel Order
                      </button>
                    )}

                    {order.status === "DELIVERED" && (
                      <div className="rating-box">
                        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
                          {currentRating ? "Your Rating:" : "Rate your order:"}
                        </span>
                        <div>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              className={
                                "star-btn " + (currentRating >= star ? "filled" : "")
                              }
                              onClick={() => rateOrder(order.id, star)}
                              aria-label={"Rate " + star + " stars"}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                        <button
                          className="logout-btn"
                          style={{
                            marginLeft: "auto",
                            borderColor: "#ff7b00",
                            color: "#ff7b00",
                          }}
                          onClick={() => reorderOrder(order)}
                        >
                          ↻ Reorder
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {currentUser.role === "KITCHEN_ADMIN" && (
          <div>
            <div className="section-head">
              <h2>Kitchen Command Center</h2>
            </div>

            <div className="store-toggle-bar">
              <div className="store-status-badge">
                <span className={"status-dot " + (storeOpen ? "" : "closed")} />
                <span>
                  Restaurant is currently{" "}
                  <span style={{ color: storeOpen ? "#34d399" : "#f87171" }}>
                    {storeOpen ? "OPEN (Accepting Orders)" : "CLOSED (Paused)"}
                  </span>
                </span>
              </div>
              <button
                className="logout-btn"
                style={{
                  borderColor: storeOpen ? "#ef4444" : "#10b981",
                  color: storeOpen ? "#f87171" : "#34d399",
                }}
                onClick={toggleStoreStatus}
              >
                {storeOpen ? "Close Kitchen" : "Reopen Kitchen"}
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-box">
                <small>Active Orders</small>
                <div style={{ color: "#ff3b5c" }}>{pendingCount}</div>
              </div>
              <div className="stat-box">
                <small>Total Orders</small>
                <div>{orders.length}</div>
              </div>
              <div className="stat-box">
                <small>Total Revenue</small>
                <div style={{ color: "#10b981" }}>₹{totalRevenue}</div>
              </div>
              <div className="stat-box">
                <small>Avg Rating</small>
                <div style={{ color: "#fbbf24" }}>
                  {avgRating ? avgRating + " ★" : "—"}
                </div>
              </div>
            </div>

            {topDishes.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 700, marginBottom: 8 }}>
                  TOP SELLING • TODAY'S REVENUE: ₹{todayRevenue} ({todaysOrders.length} orders)
                </div>
                <div className="top-dishes-row">
                  {topDishes.map(([name, qty]) => (
                    <div key={name} className="top-dish-pill">
                      <span>{name}</span>
                      <strong>{qty} sold</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="filter-tabs">
              {["ACTIVE", "PLACED", "PREPARING", "READY_FOR_PICKUP", "DELIVERED", "ALL"].map(
                (tab) => (
                  <button
                    key={tab}
                    className={"filter-tab " + (orderFilter === tab ? "active" : "")}
                    onClick={() => setOrderFilter(tab)}
                  >
                    {tab.replace(/_/g, " ")}
                  </button>
                )
              )}
            </div>

            {filteredAdminOrders.length === 0 ? (
              <div className="order-card" style={{ color: "#94a3b8" }}>
                No orders in this filter.
              </div>
            ) : (
              filteredAdminOrders.map((order) => {
                const currentRating = order.rating || orderRatings[order.id];
                return (
                  <div key={order.id} className="order-card">
                    <div className="order-head">
                      <strong>
                        Order #{order.id} • ₹{order.totalAmount}
                        {currentRating ? (
                          <span style={{ color: "#fbbf24", marginLeft: 10, fontSize: 13 }}>
                            ★ {currentRating}/5
                          </span>
                        ) : null}
                      </strong>
                      <span className={"status-pill s-" + order.status}>
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    {renderOrderItems(order.items)}
                    <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>
                      Customer:{" "}
                      <strong style={{ color: "#fff" }}>{order.customer?.name}</strong> •{" "}
                      {order.deliveryAddress}
                      {order.deliveryRider ? " • Rider: " + order.deliveryRider.name : ""}
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
                        <>
                          <button
                            className="logout-btn"
                            onClick={() => updateOrderStatus(order.id, "PREPARING")}
                          >
                            Mark Preparing
                          </button>
                          <button
                            className="logout-btn"
                            onClick={() => updateOrderStatus(order.id, "READY_FOR_PICKUP")}
                          >
                            Ready for Pickup
                          </button>
                          {riders.length > 0 && (
                            <select
                              className="select"
                              style={{ width: "auto", padding: "7px 12px", fontSize: 12 }}
                              defaultValue=""
                              onChange={(e) => assignRider(order.id, e.target.value)}
                            >
                              <option value="" disabled>
                                Assign Private Rider...
                              </option>
                              {riders.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ))}
                            </select>
                          )}
                        </>
                      )}
                      <button className="logout-btn" onClick={() => window.print()}>
                        Print Bill
                      </button>
                    </div>
                  </div>
                );
              })
            )}

            <div className="section-head" style={{ marginTop: 28 }}>
              <h2>Manage Menu</h2>
            </div>
            <div className="order-card">
              <form
                onSubmit={addMenuItem}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: 10,
                  marginBottom: 16,
                  alignItems: "center",
                }}
              >
                <input
                  className="input"
                  placeholder="Dish name"
                  value={newDish.name}
                  onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                  required
                />
                <input
                  className="input"
                  placeholder="Description"
                  value={newDish.description}
                  onChange={(e) =>
                    setNewDish({ ...newDish, description: e.target.value })
                  }
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Price (₹)"
                  value={newDish.price}
                  onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                  required
                />
                <input
                  className="input"
                  placeholder="Category"
                  value={newDish.category}
                  onChange={(e) =>
                    setNewDish({ ...newDish, category: e.target.value })
                  }
                />
                <input
                  className="input"
                  placeholder="Image URL (optional)"
                  value={newDish.imageUrl}
                  onChange={(e) =>
                    setNewDish({ ...newDish, imageUrl: e.target.value })
                  }
                />
                {(newDish.name || newDish.imageUrl) && (
                  <img
                    src={getDishImage(newDish)}
                    alt="Preview"
                    style={{
                      width: 48,
                      height: 42,
                      borderRadius: 10,
                      objectFit: "cover",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  />
                )}
                <button
                  type="submit"
                  className="btn-grad"
                  style={{ padding: "10px 14px" }}
                >
                  {editingDishId ? "Save Changes" : "+ Add Dish"}
                </button>
              </form>
              {allMenu.map((item) => (
                <div key={item.id} className="cart-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img
                      src={getDishImage(item)}
                      alt={item.name}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        objectFit: "cover",
                      }}
                    />
                    <div>
                      <strong>{item.name}</strong> — ₹{item.price}{" "}
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: item.available ? "#34d399" : "#ff6b81",
                        }}
                      >
                        ({item.available ? "Available" : "Sold Out"})
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      className="logout-btn"
                      onClick={() => startEditDish(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="logout-btn"
                      onClick={() =>
                        toggleDishAvailability(item.id, item.available)
                      }
                    >
                      {item.available ? "Mark Sold Out" : "Mark Available"}
                    </button>
                    <button
                      className="logout-btn"
                      style={{ borderColor: "#ff3b5c", color: "#ff6b81" }}
                      onClick={() => deleteDish(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentUser.role === "DELIVERY_RIDER" && (
          <div style={{ maxWidth: 820, margin: "0 auto" }}>
            <div className="section-head">
              <h2>Active Deliveries ({myRiderOrders.length})</h2>
            </div>
            {myRiderOrders.length === 0 ? (
              <div className="order-card" style={{ color: "#94a3b8" }}>
                No active deliveries right now.
              </div>
            ) : (
              myRiderOrders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-head">
                    <strong>
                      Order #{order.id} • ₹{order.totalAmount}
                    </strong>
                    <span className={"status-pill s-" + order.status}>
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  {renderOrderItems(order.items)}
                  <div style={{ fontSize: 14, marginBottom: 14, color: "#cbd5e1" }}>
                    <div>
                      <strong style={{ color: "#fff" }}>Customer:</strong>{" "}
                      {order.customer?.name} ({order.customer?.phone})
                    </div>
                    <div>
                      <strong style={{ color: "#fff" }}>Drop Address:</strong>{" "}
                      {order.deliveryAddress}
                    </div>
                  </div>
                  <div className="action-row" style={{ marginBottom: 14 }}>
                    {order.customer?.phone && (
                      <a href={"tel:" + order.customer.phone} className="action-link">
                        Call Customer
                      </a>
                    )}
                    {order.customer?.phone && (
                      <a
                        href={
                          "https://wa.me/91" +
                          order.customer.phone.replace(/\D/g, "") +
                          "?text=" +
                          encodeURIComponent(
                            "Hi " +
                              (order.customer?.name || "") +
                              ", I am on the way with your SpiceRoute Order #" +
                              order.id
                          )
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="action-link whatsapp"
                      >
                        WhatsApp
                      </a>
                    )}
                    <a
                      href={
                        "https://www.google.com/maps/search/?api=1&query=" +
                        encodeURIComponent(order.deliveryAddress || "")
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="action-link maps"
                    >
                      Open in Maps
                    </a>
                  </div>
                  <button
                    className="btn-grad"
                    style={{ background: "#10b981" }}
                    onClick={() => updateOrderStatus(order.id, "DELIVERED")}
                  >
                    ✓ Mark Delivered
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Customer Only) */}
      {currentUser.role === "CUSTOMER" && (
        <nav className="mobile-bottom-nav">
          <button
            className={"mob-nav-btn " + (!showOrders && !cartOpen ? "active" : "")}
            onClick={() => {
              setShowOrders(false);
              setCartOpen(false);
            }}
          >
            <span>Menu</span>
          </button>
          <button
            className={"mob-nav-btn " + (showOrders ? "active" : "")}
            onClick={() => {
              setShowOrders(true);
              setCartOpen(false);
            }}
          >
            <span>Orders</span>
          </button>
          <button
            className={"mob-nav-btn " + (cartOpen ? "active" : "")}
            onClick={() => setCartOpen(true)}
          >
            <span>Cart</span>
            {totalQty > 0 && <span className="mob-badge">{totalQty}</span>}
          </button>
        </nav>
      )}

      {currentUser.role === "CUSTOMER" && !showOrders && totalQty > 0 && (
        <div className="floating-cart" onClick={() => setCartOpen(true)}>
          <div>
            <strong>
              {totalQty} item{totalQty > 1 ? "s" : ""} • ₹{itemTotal}
            </strong>
            <span>Free private delivery applied</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearCart();
              }}
              style={{
                background: "rgba(239, 68, 68, 0.2)",
                border: "1px solid rgba(239, 68, 68, 0.45)",
                color: "#fca5a5",
                borderRadius: 10,
                padding: "8px 12px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <div className="fc-cta">View Cart →</div>
          </div>
        </div>
      )}

      {/* Dish Customization Modal */}
      {customizingItem && (
        <div className="modal-center" onClick={() => setCustomizingItem(null)}>
          <div className="upi-box" style={{ textAlign: "left" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>{customizingItem.name}</h3>
              <button className="logout-btn" onClick={() => setCustomizingItem(null)}>
                ✕
              </button>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94a3b8" }}>
              Base price: ₹{customizingItem.price}
            </p>

            <div className="cust-group">
              <div className="cust-group-title">Portion Size</div>
              <div className="cust-chips">
                {PORTIONS.map((p) => (
                  <button
                    key={p.label}
                    className={"cust-chip " + (selectedPortion.label === p.label ? "active" : "")}
                    onClick={() => setSelectedPortion(p)}
                  >
                    {p.label} {p.extra > 0 ? `(+₹${p.extra})` : ""}
                  </button>
                ))}
              </div>
            </div>

            <div className="cust-group">
              <div className="cust-group-title">Spice Level</div>
              <div className="cust-chips">
                {SPICE_LEVELS.map((sp) => (
                  <button
                    key={sp}
                    className={"cust-chip " + (selectedSpice === sp ? "active" : "")}
                    onClick={() => setSelectedSpice(sp)}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            <div className="cust-group">
              <div className="cust-group-title">Add-ons (Optional)</div>
              <div className="cust-chips">
                {ADD_ONS.map((a) => {
                  const active = selectedAddOns.some((s) => s.id === a.id);
                  return (
                    <button
                      key={a.id}
                      className={"cust-chip " + (active ? "active" : "")}
                      onClick={() => toggleAddOn(a)}
                    >
                      {a.label} (+₹{a.price})
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              className="btn-grad"
              style={{ width: "100%", marginTop: 10 }}
              onClick={confirmAddCustomized}
            >
              Add to Cart • ₹{customTotalPrice}
            </button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="backdrop" onClick={() => setCartOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 20 }}>Your Cart</h3>
              <div style={{ display: "flex", gap: 8 }}>
                {cart.length > 0 && (
                  <button
                    className="logout-btn"
                    style={{ borderColor: "#ef4444", color: "#f87171" }}
                    onClick={clearCart}
                  >
                    Clear Cart
                  </button>
                )}
                <button className="logout-btn" onClick={() => setCartOpen(false)}>
                  Close ✕
                </button>
              </div>
            </div>

            {cart.length === 0 ? (
              <div
                className="drawer-card"
                style={{ textAlign: "center", padding: "36px 20px" }}
              >
                <div style={{ fontSize: 36, marginBottom: 8 }}>🍽️</div>
                <h4 style={{ margin: "0 0 6px" }}>Your cart is empty</h4>
                <p style={{ margin: "0 0 16px", fontSize: 13, color: "#94a3b8" }}>
                  Add a few delicious dishes from our menu to get started.
                </p>
                <button className="btn-grad" onClick={() => setCartOpen(false)}>
                  Browse Menu
                </button>
              </div>
            ) : (
              <>
                <div className="drawer-card">
                  {cart.map((c) => (
                    <div key={c.cartKey} className="cart-row">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                        {c.customLabel && (
                          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                            {c.customLabel}
                          </div>
                        )}
                        <div style={{ fontSize: 12, color: "#ff7b00", fontWeight: 700 }}>
                          ₹{c.price * c.quantity}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div className="stepper">
                          <button onClick={() => updateCartQty(c.cartKey, -1)}>−</button>
                          <span>{c.quantity}</span>
                          <button onClick={() => updateCartQty(c.cartKey, 1)}>+</button>
                        </div>
                        <button
                          onClick={() => removeFromCart(c.cartKey)}
                          title="Remove item"
                          style={{
                            background: "rgba(239, 68, 68, 0.14)",
                            border: "1px solid rgba(239, 68, 68, 0.35)",
                            color: "#f87171",
                            borderRadius: 8,
                            padding: "5px 8px",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                  <input
                    className="input"
                    style={{ marginTop: 12, fontSize: 13 }}
                    placeholder="Cooking instructions (e.g., less spicy)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <div className="drawer-card">
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
                    Apply Coupon
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      className="input"
                      placeholder="Try FIRST50"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                    />
                    <button className="logout-btn" onClick={applyCoupon}>
                      Apply
                    </button>
                  </div>
                </div>

                <div className="drawer-card">
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
                    Payment Method
                  </div>
                  <div className="pay-grid">
                    <button
                      className={"pay-btn " + (paymentMethod === "COD" ? "active" : "")}
                      onClick={() => setPaymentMethod("COD")}
                    >
                      Cash on Delivery
                    </button>
                    <button
                      className={"pay-btn " + (paymentMethod === "UPI" ? "active" : "")}
                      onClick={() => setPaymentMethod("UPI")}
                    >
                      UPI / Online
                    </button>
                  </div>
                </div>

                <div className="drawer-card">
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
                    Delivery Address
                  </div>
                  <div className="addr-chips">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.label}
                        type="button"
                        className={"addr-chip " + (address === a.text ? "active" : "")}
                        onClick={() => setAddress(a.text)}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                  <input
                    className="input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter delivery address"
                  />
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <select
                      className="select"
                      style={{ width: 110, padding: "7px 10px", fontSize: 12 }}
                      value={newAddrLabel}
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                    <button
                      type="button"
                      className="logout-btn"
                      style={{ flex: 1 }}
                      onClick={saveCurrentAddress}
                    >
                      + Save Address
                    </button>
                  </div>
                </div>

                <div className="drawer-card">
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 10 }}>
                    Bill Details
                  </div>
                  <div className="bill-line">
                    <span>Item Total</span>
                    <span>₹{itemTotal}</span>
                  </div>
                  <div className="bill-line">
                    <span>Private Delivery Fee</span>
                    <span style={{ color: "#34d399", fontWeight: 700 }}>FREE</span>
                  </div>
                  <div className="bill-line">
                    <span>GST & Taxes (5%)</span>
                    <span>₹{taxes}</span>
                  </div>
                  {discount > 0 && (
                    <div
                      className="bill-line"
                      style={{ color: "#34d399", fontWeight: 700 }}
                    >
                      <span>Coupon Discount</span>
                      <span>− ₹{discount}</span>
                    </div>
                  )}
                  <div className="bill-line total">
                    <span>TO PAY</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>

                <button className="btn-grad" onClick={handlePlaceOrderClick}>
                  Place Order • ₹{grandTotal}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {showUpiModal && (
        <div className="modal-center" onClick={() => setShowUpiModal(false)}>
          <div className="upi-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: "0 0 4px" }}>Scan & Pay to Hotel</h3>
            <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>
              {HOTEL_NAME} • Amount:{" "}
              <strong style={{ color: "#fff" }}>₹{grandTotal}</strong>
            </p>
            <div className="qr-frame">
              <img
                src={
                  "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" +
                  encodeURIComponent(upiPayUrl)
                }
                alt="Hotel UPI QR Code"
              />
            </div>
            <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 10 }}>
              UPI ID: <strong style={{ color: "#fff" }}>{HOTEL_UPI_ID}</strong>
            </p>
            <a
              href={upiPayUrl}
              className="action-link"
              style={{ display: "block", marginBottom: 12, textAlign: "center" }}
            >
              Open GPay / PhonePe / Paytm
            </a>
            <input
              className="input"
              style={{ marginBottom: 12, fontSize: 13 }}
              placeholder="UTR / Ref No. (Optional — helps kitchen verify faster)"
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
            />
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="logout-btn"
                style={{ flex: 1 }}
                onClick={() => setShowUpiModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-grad"
                style={{ flex: 1, padding: "10px 14px" }}
                onClick={confirmUpiPayment}
              >
                I've Paid • Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}