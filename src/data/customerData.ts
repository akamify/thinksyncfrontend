// Customer Profile Data with Complete Schema

export interface Address {
  address_id: string;
  address_type: 'Home' | 'Office' | 'Other';
  address_line_1: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface Order {
  order_id: string;
  product_sku: string;
  product_name: string;
  category: string;
  order_date: string;
  order_value: number;
  quantity: number;
  order_status: 'completed' | 'processing' | 'pending' | 'cancelled';
}

export interface CustomerProfile {
  customer_id: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  email: string;
  email_verified: boolean;
  phone_number: string;
  whatsapp_number: string;
  preferred_language: string;
  account_created_at: string;
  addresses: Address[];
  whatsapp_optin: boolean;
  whatsapp_optin_source: string;
  whatsapp_optin_date: string;
  whatsapp_last_message_date: string;
  whatsapp_last_reply_date: string;
  preferred_message_time: string;
  unsubscribe_status: boolean;
  first_order_date: string;
  last_order_date: string;
  total_orders: number;
  total_spent: number;
  average_order_value: number;
  payment_preference: string;
  return_rate: number;
  orders: Order[];
  last_product_viewed: string;
  last_category_viewed: string;
  cart_add_count_30d: number;
  cart_abandoned: boolean;
  wishlist_category: string;
  wishlist_count: number;
  favorite_category: string;
  favorite_brand: string;
  price_sensitivity: 'Low' | 'Medium' | 'High';
  discount_affinity: boolean;
  communication_channel: string;
  rfm_recency: number;
  rfm_frequency: number;
  rfm_monetary: number;
  rfm_segment: string;
  customer_ltv: number;
  churn_probability: number;
  propensity_to_buy: number;
  amazon_customer: boolean;
  flipkart_customer: boolean;
  offline_customer: boolean;
  other_platforms: string;
  customer_tags: string[];
  support_ticket_count: number;
  notes: string;
  last_updated_at: string;
}

export const mockCustomers: CustomerProfile[] = [
  {
    customer_id: 'CUST001',
    full_name: 'Rajesh Kumar',
    gender: 'Male',
    date_of_birth: '1985-03-15',
    email: 'rajesh.kumar@email.com',
    email_verified: true,
    phone_number: '+919876543210',
    whatsapp_number: '+919876543210',
    preferred_language: 'Hindi',
    account_created_at: '2022-01-15T10:30:00Z',
    addresses: [
      {
        address_id: 'ADDR001',
        address_type: 'Home',
        address_line_1: '123 MG Road, Sector 18',
        city: 'Noida',
        state: 'Uttar Pradesh',
        pincode: '201301',
        country: 'India',
        latitude: 28.5355,
        longitude: 77.3910
      }
    ],
    whatsapp_optin: true,
    whatsapp_optin_source: 'Website',
    whatsapp_optin_date: '2022-01-15T10:30:00Z',
    whatsapp_last_message_date: '2024-01-05T14:20:00Z',
    whatsapp_last_reply_date: '2024-01-05T15:10:00Z',
    preferred_message_time: '18:00-21:00',
    unsubscribe_status: false,
    first_order_date: '2022-02-01',
    last_order_date: '2024-01-03',
    total_orders: 45,
    total_spent: 125000,
    average_order_value: 2777.78,
    payment_preference: 'Credit Card',
    return_rate: 0.05,
    orders: [
      {
        order_id: 'ORD001',
        product_sku: 'ELEC001',
        product_name: 'Premium Wireless Headphones',
        category: 'Electronics',
        order_date: '2024-01-03',
        order_value: 4500,
        quantity: 1,
        order_status: 'completed'
      },
      {
        order_id: 'ORD002',
        product_sku: 'ELEC002',
        product_name: 'Smart Watch Pro',
        category: 'Electronics',
        order_date: '2023-12-15',
        order_value: 8500,
        quantity: 1,
        order_status: 'completed'
      }
    ],
    last_product_viewed: 'Laptop Stand',
    last_category_viewed: 'Electronics',
    cart_add_count_30d: 8,
    cart_abandoned: false,
    wishlist_category: 'Electronics',
    wishlist_count: 5,
    favorite_category: 'Electronics',
    favorite_brand: 'Sony',
    price_sensitivity: 'Low',
    discount_affinity: false,
    communication_channel: 'WhatsApp',
    rfm_recency: 3,
    rfm_frequency: 45,
    rfm_monetary: 125000,
    rfm_segment: 'Champions',
    customer_ltv: 375000,
    churn_probability: 0.05,
    propensity_to_buy: 0.92,
    amazon_customer: true,
    flipkart_customer: false,
    offline_customer: false,
    other_platforms: '',
    customer_tags: ['VIP', 'Repeat', 'High-Value'],
    support_ticket_count: 2,
    notes: 'Premium customer, prefers electronics',
    last_updated_at: '2024-01-06T10:00:00Z'
  },
  {
    customer_id: 'CUST002',
    full_name: 'Priya Sharma',
    gender: 'Female',
    date_of_birth: '1990-07-22',
    email: 'priya.sharma@email.com',
    email_verified: true,
    phone_number: '+919876543211',
    whatsapp_number: '+919876543211',
    preferred_language: 'English',
    account_created_at: '2023-03-10T09:15:00Z',
    addresses: [
      {
        address_id: 'ADDR002',
        address_type: 'Home',
        address_line_1: '456 Park Street, Gomti Nagar',
        city: 'Lucknow',
        state: 'Uttar Pradesh',
        pincode: '226010',
        country: 'India',
        latitude: 26.8467,
        longitude: 80.9462
      }
    ],
    whatsapp_optin: true,
    whatsapp_optin_source: 'Mobile App',
    whatsapp_optin_date: '2023-03-10T09:15:00Z',
    whatsapp_last_message_date: '2024-01-04T11:30:00Z',
    whatsapp_last_reply_date: '2024-01-04T12:00:00Z',
    preferred_message_time: '10:00-13:00',
    unsubscribe_status: false,
    first_order_date: '2023-03-20',
    last_order_date: '2024-01-02',
    total_orders: 28,
    total_spent: 85000,
    average_order_value: 3035.71,
    payment_preference: 'UPI',
    return_rate: 0.08,
    orders: [
      {
        order_id: 'ORD003',
        product_sku: 'CLOTH001',
        product_name: 'Designer Saree',
        category: 'Clothes',
        order_date: '2024-01-02',
        order_value: 6500,
        quantity: 1,
        order_status: 'completed'
      },
      {
        order_id: 'ORD004',
        product_sku: 'CLOTH002',
        product_name: 'Ethnic Kurti Set',
        category: 'Clothes',
        order_date: '2023-12-20',
        order_value: 3200,
        quantity: 2,
        order_status: 'completed'
      }
    ],
    last_product_viewed: 'Handbag',
    last_category_viewed: 'Clothes',
    cart_add_count_30d: 5,
    cart_abandoned: true,
    wishlist_category: 'Clothes',
    wishlist_count: 12,
    favorite_category: 'Clothes',
    favorite_brand: 'FabIndia',
    price_sensitivity: 'Medium',
    discount_affinity: true,
    communication_channel: 'WhatsApp',
    rfm_recency: 4,
    rfm_frequency: 28,
    rfm_monetary: 85000,
    rfm_segment: 'Loyal',
    customer_ltv: 255000,
    churn_probability: 0.12,
    propensity_to_buy: 0.85,
    amazon_customer: false,
    flipkart_customer: true,
    offline_customer: true,
    other_platforms: 'Myntra',
    customer_tags: ['Loyal', 'Fashion-Lover'],
    support_ticket_count: 1,
    notes: 'Prefers ethnic wear, responds well to discounts',
    last_updated_at: '2024-01-06T10:00:00Z'
  },
  {
    customer_id: 'CUST003',
    full_name: 'Amit Patel',
    gender: 'Male',
    date_of_birth: '1988-11-05',
    email: 'amit.patel@email.com',
    email_verified: true,
    phone_number: '+919876543212',
    whatsapp_number: '+919876543212',
    preferred_language: 'Gujarati',
    account_created_at: '2021-06-20T14:45:00Z',
    addresses: [
      {
        address_id: 'ADDR003',
        address_type: 'Office',
        address_line_1: '789 Business Hub, Vastrapur',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pincode: '380015',
        country: 'India',
        latitude: 23.0225,
        longitude: 72.5714
      }
    ],
    whatsapp_optin: false,
    whatsapp_optin_source: '',
    whatsapp_optin_date: '',
    whatsapp_last_message_date: '',
    whatsapp_last_reply_date: '',
    preferred_message_time: '',
    unsubscribe_status: true,
    first_order_date: '2021-07-10',
    last_order_date: '2023-11-15',
    total_orders: 15,
    total_spent: 42000,
    average_order_value: 2800,
    payment_preference: 'Debit Card',
    return_rate: 0.15,
    orders: [
      {
        order_id: 'ORD005',
        product_sku: 'ELEC003',
        product_name: 'Wireless Mouse',
        category: 'Electronics',
        order_date: '2023-11-15',
        order_value: 1200,
        quantity: 1,
        order_status: 'completed'
      }
    ],
    last_product_viewed: 'Keyboard',
    last_category_viewed: 'Electronics',
    cart_add_count_30d: 1,
    cart_abandoned: false,
    wishlist_category: 'Electronics',
    wishlist_count: 3,
    favorite_category: 'Electronics',
    favorite_brand: 'Logitech',
    price_sensitivity: 'High',
    discount_affinity: true,
    communication_channel: 'Email',
    rfm_recency: 52,
    rfm_frequency: 15,
    rfm_monetary: 42000,
    rfm_segment: 'At Risk',
    customer_ltv: 126000,
    churn_probability: 0.68,
    propensity_to_buy: 0.35,
    amazon_customer: true,
    flipkart_customer: true,
    offline_customer: false,
    other_platforms: '',
    customer_tags: ['At-Risk', 'Inactive'],
    support_ticket_count: 5,
    notes: 'Has not purchased in 2 months, high churn risk',
    last_updated_at: '2024-01-06T10:00:00Z'
  },
  {
    customer_id: 'CUST004',
    full_name: 'Sneha Reddy',
    gender: 'Female',
    date_of_birth: '1992-04-18',
    email: 'sneha.reddy@email.com',
    email_verified: true,
    phone_number: '+919876543213',
    whatsapp_number: '+919876543213',
    preferred_language: 'Telugu',
    account_created_at: '2023-08-05T11:20:00Z',
    addresses: [
      {
        address_id: 'ADDR004',
        address_type: 'Home',
        address_line_1: '321 Jubilee Hills',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500033',
        country: 'India',
        latitude: 17.4326,
        longitude: 78.4071
      }
    ],
    whatsapp_optin: true,
    whatsapp_optin_source: 'Website',
    whatsapp_optin_date: '2023-08-05T11:20:00Z',
    whatsapp_last_message_date: '2024-01-05T16:45:00Z',
    whatsapp_last_reply_date: '2024-01-05T17:00:00Z',
    preferred_message_time: '19:00-22:00',
    unsubscribe_status: false,
    first_order_date: '2023-08-15',
    last_order_date: '2024-01-04',
    total_orders: 12,
    total_spent: 38000,
    average_order_value: 3166.67,
    payment_preference: 'Credit Card',
    return_rate: 0.03,
    orders: [
      {
        order_id: 'ORD006',
        product_sku: 'ELEC004',
        product_name: 'Bluetooth Speaker',
        category: 'Electronics',
        order_date: '2024-01-04',
        order_value: 3500,
        quantity: 1,
        order_status: 'completed'
      },
      {
        order_id: 'ORD007',
        product_sku: 'HOME001',
        product_name: 'Air Purifier',
        category: 'Home Appliances',
        order_date: '2023-12-28',
        order_value: 12000,
        quantity: 1,
        order_status: 'completed'
      }
    ],
    last_product_viewed: 'Vacuum Cleaner',
    last_category_viewed: 'Home Appliances',
    cart_add_count_30d: 4,
    cart_abandoned: false,
    wishlist_category: 'Home Appliances',
    wishlist_count: 7,
    favorite_category: 'Electronics',
    favorite_brand: 'Samsung',
    price_sensitivity: 'Medium',
    discount_affinity: false,
    communication_channel: 'WhatsApp',
    rfm_recency: 2,
    rfm_frequency: 12,
    rfm_monetary: 38000,
    rfm_segment: 'Promising',
    customer_ltv: 114000,
    churn_probability: 0.18,
    propensity_to_buy: 0.78,
    amazon_customer: true,
    flipkart_customer: false,
    offline_customer: false,
    other_platforms: '',
    customer_tags: ['New', 'Promising'],
    support_ticket_count: 0,
    notes: 'New customer with good engagement',
    last_updated_at: '2024-01-06T10:00:00Z'
  },
  {
    customer_id: 'CUST005',
    full_name: 'Vikram Singh',
    gender: 'Male',
    date_of_birth: '1983-09-30',
    email: 'vikram.singh@email.com',
    email_verified: true,
    phone_number: '+919876543214',
    whatsapp_number: '+919876543214',
    preferred_language: 'Hindi',
    account_created_at: '2020-11-12T08:30:00Z',
    addresses: [
      {
        address_id: 'ADDR005',
        address_type: 'Home',
        address_line_1: '567 Civil Lines',
        city: 'Kanpur',
        state: 'Uttar Pradesh',
        pincode: '208001',
        country: 'India',
        latitude: 26.4499,
        longitude: 80.3319
      }
    ],
    whatsapp_optin: true,
    whatsapp_optin_source: 'Mobile App',
    whatsapp_optin_date: '2020-11-12T08:30:00Z',
    whatsapp_last_message_date: '2024-01-01T10:00:00Z',
    whatsapp_last_reply_date: '2024-01-01T10:30:00Z',
    preferred_message_time: '08:00-11:00',
    unsubscribe_status: false,
    first_order_date: '2020-12-01',
    last_order_date: '2024-01-05',
    total_orders: 52,
    total_spent: 156000,
    average_order_value: 3000,
    payment_preference: 'Net Banking',
    return_rate: 0.06,
    orders: [
      {
        order_id: 'ORD008',
        product_sku: 'ELEC005',
        product_name: 'Gaming Console',
        category: 'Electronics',
        order_date: '2024-01-05',
        order_value: 35000,
        quantity: 1,
        order_status: 'completed'
      },
      {
        order_id: 'ORD009',
        product_sku: 'ELEC006',
        product_name: 'Gaming Headset',
        category: 'Electronics',
        order_date: '2024-01-05',
        order_value: 8500,
        quantity: 1,
        order_status: 'completed'
      }
    ],
    last_product_viewed: 'Gaming Chair',
    last_category_viewed: 'Electronics',
    cart_add_count_30d: 10,
    cart_abandoned: false,
    wishlist_category: 'Electronics',
    wishlist_count: 15,
    favorite_category: 'Electronics',
    favorite_brand: 'PlayStation',
    price_sensitivity: 'Low',
    discount_affinity: false,
    communication_channel: 'WhatsApp',
    rfm_recency: 1,
    rfm_frequency: 52,
    rfm_monetary: 156000,
    rfm_segment: 'Champions',
    customer_ltv: 468000,
    churn_probability: 0.03,
    propensity_to_buy: 0.95,
    amazon_customer: true,
    flipkart_customer: true,
    offline_customer: false,
    other_platforms: 'Croma',
    customer_tags: ['VIP', 'Champions', 'Gaming-Enthusiast'],
    support_ticket_count: 1,
    notes: 'Top customer, gaming enthusiast',
    last_updated_at: '2024-01-06T10:00:00Z'
  }
];
