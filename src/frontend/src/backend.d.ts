import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Inquiry {
    name: string;
    email: string;
    message: string;
    timestamp: Time;
    productInterest: string;
    phone: string;
}
export type Time = bigint;
export interface Product {
    name: string;
    description: string;
    category: string;
}
export interface CompanyInfo {
    about: string;
    tagline: string;
    address: string;
    phone: string;
}
export interface backendInterface {
    getAllInquiries(): Promise<Array<Inquiry>>;
    getAllProducts(): Promise<Array<Product>>;
    getCompanyInfo(): Promise<CompanyInfo>;
    getProduct(name: string): Promise<Product>;
    initializeProducts(): Promise<void>;
    setCompanyInfo(tagline: string, about: string, address: string, phone: string): Promise<void>;
    submitInquiry(name: string, email: string, phone: string, message: string, productInterest: string): Promise<void>;
}
