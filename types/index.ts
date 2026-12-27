import { AxiosError } from "axios";

export type Product = {
  createdAt: string;
  description: string;
  image_url: string;
  name: string;
  price: string;
  product_id: string;
  updatedAt: string;
};

export type CartItem = {
  cart_id: string;
  cart_item_id: string;
  createdAt: string;
  product_id: string;
  product: Pick<Product, "product_id" | "name" | "price" | "image_url">;
  quantity: string;
  total_amount: string;
  updatedAt: string;
};

export type CartType = {
  pending_payment?: {
    order_id: string;
    amount: string;
    created_at: string;
    under_review: boolean;
  } | null;
  cart_id: string;
  customer_id: string;
  cart_items: CartItem[];
  createdAt?: string;
  updatedAt?: string;
  status: "active" | "completed";
  item_count: number;
  total_quantity: number;
  subtotal: string;
  version: number;
};

export type OrderItem = {
  order_id: string;
  order_item_id: string;
  product_id: string;
  product: Product;
  quantity: string;
  total_amount: string;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  address: Address;
  customer_id: string;
  order_id: string;
  order_items: OrderItem[];
  status: "pending" | "shipped" | "delivered" | "cancelled" | "processing";
  order_amount: string;
  createdAt: string;
  updatedAt: string;
};

export type SignUpFormData = {
  username: string;
  email: string;
  password: string;
  [key: string]: string;
};

export type SignInFormData = {
  email: string;
  password: string;
  [key: string]: string;
};

export type User = {
  id?: string;
  username: string;
  address?: string;
  customer_id?: string;
  email: string;
  avatar?: string;
  password?: string;
  updatedAt?: string;
  createdAt?: string;
};

export type RegisterResponse = {
  requiresVerification: boolean;
  email: string;
  message?: string;
};

export type VerifyOtpParams = {
  email: string;
  otp: string;
};

export type ResendOtpParams = {
  email: string;
};

export type UserData = {
  user: User;
  accessToken: string;
};

export type Address = {
  address_id: string;
  country: string;
  full_name: string;
  phone: string;
  pincode: string;
  flat_no: string;
  street: string;
  city: string;
  state: string;
  default: boolean;
  customer_id: string;
  createdAt: string;
  updatedAt: string;
  customer: User;
};

export type AddressFormData = {
  name: string;
  mobile: string;
  pinCode: string;
  apartment: string;
  area: string;
  city: string;
  state: string;
  country: string;
  isDefault: boolean;
  [key: string]: string | boolean;
};

export type AddressModes = "create" | "edit";

export interface PaymentParams {
  checkout_key: string;
  cart_id: string;
  cart_version: number;
  address_id: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_email: string;
  payment_method: PaymentMethod;
}

export interface CashPaymentParams {
  checkout_key: string;
  cart_id: string;
  cart_version: number;
  address_id: string;
  payment_method: PaymentMethod;
}

export type CustomError = AxiosError<
  {
    message?: string;
    errors?: { message: string; property?: string }[];
  },
  any
>;

export type PaymentStatus = "idle" | "loading" | "success" | "error";
export type PaymentMethod = "card" | "cash";
