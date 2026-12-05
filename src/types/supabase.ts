export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      bucket_list_items: {
        Row: {
          added_at: string;
          adventure_id: string;
          guest_token: string;
          id: number;
          status: string;
          updated_at: string;
        };
        Insert: {
          added_at?: string;
          adventure_id: string;
          guest_token: string;
          id?: never;
          status?: string;
          updated_at?: string;
        };
        Update: {
          added_at?: string;
          adventure_id?: string;
          guest_token?: string;
          id?: never;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      thrill_bookings: {
        Row: {
          adventure_id: string;
          adventure_title: string;
          adventurers: number;
          booking_code: string;
          booking_date: string;
          created_at: string;
          email: string;
          experience_level: string;
          full_name: string;
          grand_total_inr: number;
          guest_token: string;
          hub_code: string;
          id: number;
          include_gopro: boolean;
          phone: string;
        };
        Insert: {
          adventure_id: string;
          adventure_title: string;
          adventurers: number;
          booking_code: string;
          booking_date: string;
          created_at?: string;
          email: string;
          experience_level: string;
          full_name: string;
          grand_total_inr: number;
          guest_token: string;
          hub_code: string;
          id?: never;
          include_gopro?: boolean;
          phone: string;
        };
        Update: {
          adventure_id?: string;
          adventure_title?: string;
          adventurers?: number;
          booking_code?: string;
          booking_date?: string;
          created_at?: string;
          email?: string;
          experience_level?: string;
          full_name?: string;
          grand_total_inr?: number;
          guest_token?: string;
          hub_code?: string;
          id?: never;
          include_gopro?: boolean;
          phone?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
