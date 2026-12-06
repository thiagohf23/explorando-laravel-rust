export interface User {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    icon: string;
    color_token: string;
    badge_label: string | null;
    description: string | null;
    is_electronic: boolean;
    is_active: boolean;
    sort_order: number;
    active_products_count?: number;
}

export interface Badge {
    id: number;
    name: string;
    slug: string;
    color_token: string;
    icon: string | null;
    is_active: boolean;
    products_count?: number;
}

export interface SearchTerm {
    id: number;
    term: string;
    hits_count: number;
    last_results_count: number;
    last_searched_at: string;
}

export interface Product {
    id: number;
    name: string;
    slug: string;
    category_id?: number | null;
    category: string;
    description: string;
    price: string;
    weight_grams: number;
    stock: number;
    badge_id?: number | null;
    badge: string | null;
    is_active: boolean;
    category_slug?: string;
    is_electronic?: boolean;
    category_icon?: string;
    category_color?: string;
    category_badge?: string | null;
    badge_color?: string;
    badge_icon?: string | null;
    units_sold?: number;
    search_score?: number;
    is_best_seller?: boolean;
    qualifies_free_shipping?: boolean;
}

export interface Coupon {
    id: number;
    code: string;
    title: string;
    description: string;
    discount_type: 'percentage' | 'fixed' | 'free_shipping';
    discount_value: string;
    min_subtotal: string | null;
    max_uses: number | null;
    used_count: number;
    show_banner: boolean;
    is_active: boolean;
    expires_at: string | null;
}

export interface AppliedCouponInfo {
    code: string;
    title: string;
    discount_type: 'percentage' | 'fixed' | 'free_shipping';
    discount_amount: string;
    free_shipping: boolean;
}

export interface StoreSetting {
    id: number;
    theme_preset: 'natal' | 'black_friday' | 'padrao';
    hero_badge: string;
    hero_title: string;
    hero_subtitle: string;
    promo_banner_enabled: boolean;
    promo_banner_text: string;
    promo_banner_coupon_code: string | null;
    free_shipping_threshold: string;
    snow_enabled: boolean;
}

export interface VerifiedCartItem {
    id: number;
    product_id: number;
    product_name: string;
    product_slug: string;
    category: string;
    unit_price: string;
    line_total: string;
    weight_grams: number;
    quantity: number;
    available_stock: number;
    is_active: boolean;
    is_available: boolean;
    issue: string | null;
}

export interface CartSummary {
    items: VerifiedCartItem[];
    total_units: number;
    total_weight_grams: number;
    subtotal: string;
    has_issues: boolean;
    issues: string[];
    can_checkout: boolean;
}

export interface ShippingQuote {
    method: 'pac' | 'sedex' | 'pickup';
    label: string;
    description: string;
    days: number;
    cost: string;
    free_applied: boolean;
    cep: string;
    region_name: string;
}

export interface Address {
    id: number;
    user_id: number;
    label: string;
    recipient_name: string;
    cep: string;
    street: string;
    number: string;
    complement: string | null;
    neighborhood: string;
    city: string;
    state: string;
    is_default: boolean;
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    product_name: string;
    unit_price: string;
    weight_grams: number;
    quantity: number;
    line_total: string;
}

export interface Order {
    id: number;
    user_id: number;
    order_number: string;
    status: 'pending' | 'confirmed' | 'shipped';
    payment_method: 'pix' | 'credit_card' | 'boleto';
    shipping_method: string;
    shipping_label: string;
    shipping_days: number;
    subtotal: string;
    discount: string;
    coupon_code: string | null;
    coupon_discount: string;
    shipping_cost: string;
    total: string;
    total_weight_grams: number;
    recipient_name: string;
    shipping_cep: string;
    shipping_street: string;
    shipping_number: string;
    shipping_complement: string | null;
    shipping_neighborhood: string;
    shipping_city: string;
    shipping_state: string;
    tracking_code: string | null;
    verified_at: string | null;
    created_at: string;
    items?: OrderItem[];
}

export interface SharedPageProps {
    name: string;
    auth: {
        user: User | null;
    };
    cartCount: number;
    storeSettings: StoreSetting;
    status: string | null;
    [key: string]: unknown;
}
