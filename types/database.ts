import type { SupabaseClient } from '@supabase/supabase-js';

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string | null;
          income_range: string | null;
          financial_goal: string | null;
          risk_level: 'low' | 'medium' | 'high' | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name?: string | null;
          income_range?: string | null;
          financial_goal?: string | null;
          risk_level?: 'low' | 'medium' | 'high' | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string | null;
          income_range?: string | null;
          financial_goal?: string | null;
          risk_level?: 'low' | 'medium' | 'high' | null;
          created_at?: string;
        };
        Relationships: [];
      };
      financial_accounts: {
        Row: {
          id: string;
          user_id: string;
          monthly_income: number;
          monthly_expense: number;
          savings: number;
          credit_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          monthly_income?: number;
          monthly_expense?: number;
          savings?: number;
          credit_score?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          monthly_income?: number;
          monthly_expense?: number;
          savings?: number;
          credit_score?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      credit_profiles: {
        Row: {
          user_id: string;
          score: number;
          payment_history: number;
          credit_utilization: number;
          risk_category: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          score: number;
          payment_history: number;
          credit_utilization: number;
          risk_category: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          score?: number;
          payment_history?: number;
          credit_utilization?: number;
          risk_category?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          question: string;
          response: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          question: string;
          response: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          question?: string;
          response?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      alerts: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          message: string;
          severity: 'low' | 'medium' | 'high';
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          message: string;
          severity: 'low' | 'medium' | 'high';
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          message?: string;
          severity?: 'low' | 'medium' | 'high';
          read?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      identity_documents: {
        Row: {
          id: string;
          user_id: string;
          document_type: 'pan' | 'aadhaar' | 'selfie';
          file_url: string;
          verification_status: 'pending' | 'verified' | 'rejected';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          document_type: 'pan' | 'aadhaar' | 'selfie';
          file_url: string;
          verification_status?: 'pending' | 'verified' | 'rejected';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          document_type?: 'pan' | 'aadhaar' | 'selfie';
          file_url?: string;
          verification_status?: 'pending' | 'verified' | 'rejected';
          created_at?: string;
        };
        Relationships: [];
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          goal_type: string;
          target_amount: number;
          current_amount: number;
          deadline: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          goal_type: string;
          target_amount: number;
          current_amount?: number;
          deadline: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          goal_type?: string;
          target_amount?: number;
          current_amount?: number;
          deadline?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type AppSupabaseClient = SupabaseClient<any>;
