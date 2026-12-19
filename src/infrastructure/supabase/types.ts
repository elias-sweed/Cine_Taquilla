export interface Database {
  public: {
    Tables: {
      branches: {
        Row: {
          id: string;
          name: string;
          code: string;
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name?: string | null;
          role?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      rooms: {
        Row: {
          id: string;
          branch_id: string;
          number: string;
          name: string | null;
          capacity: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          number: string;
          name?: string | null;
          capacity: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          branch_id?: string;
          number?: string;
          name?: string | null;
          capacity?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      movies: {
        Row: {
          id: string;
          title: string;
          original_title: string | null;
          duration_minutes: number | null;
          classification: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          original_title?: string | null;
          duration_minutes?: number | null;
          classification?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          original_title?: string | null;
          duration_minutes?: number | null;
          classification?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      showtimes: {
        Row: {
          id: string;
          movie_id: string;
          room_id: string;
          show_date: string;
          show_time: string;
          end_time: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          movie_id: string;
          room_id: string;
          show_date: string;
          show_time: string;
          end_time?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          movie_id?: string;
          room_id?: string;
          show_date?: string;
          show_time?: string;
          end_time?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      tickets: {
        Row: {
          id: string;
          showtime_id: string;
          ticket_number: string;
          external_code: string | null;
          source_type: string;
          customer_name: string | null;
          quantity: number;
          status: string;
          ocr_confidence: number | null;
          ocr_raw_text: string | null;
          image_url: string | null;
          image_sha256: string | null;
          requires_review: boolean;
          review_notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          showtime_id: string;
          ticket_number: string;
          external_code?: string | null;
          source_type: string;
          customer_name?: string | null;
          quantity: number;
          status?: string;
          ocr_confidence?: number | null;
          ocr_raw_text?: string | null;
          image_url?: string | null;
          image_sha256?: string | null;
          requires_review?: boolean;
          review_notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          showtime_id?: string;
          ticket_number?: string;
          external_code?: string | null;
          source_type?: string;
          customer_name?: string | null;
          quantity?: number;
          status?: string;
          ocr_confidence?: number | null;
          ocr_raw_text?: string | null;
          image_url?: string | null;
          image_sha256?: string | null;
          requires_review?: boolean;
          review_notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      ticket_seats: {
        Row: {
          id: string;
          ticket_id: string;
          seat_code: string;
          showtime_id: string;
          is_checked_in: boolean;
          checked_in_at: string | null;
          checked_in_by: string | null;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          seat_code: string;
          showtime_id: string;
          is_checked_in?: boolean;
          checked_in_at?: string | null;
          checked_in_by?: string | null;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          seat_code?: string;
          showtime_id?: string;
          is_checked_in?: boolean;
          checked_in_at?: string | null;
          checked_in_by?: string | null;
        };
      };
      attendance_records: {
        Row: {
          id: string;
          ticket_id: string;
          showtime_id: string;
          checked_in_at: string;
          checked_in_by: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          showtime_id: string;
          checked_in_at?: string;
          checked_in_by: string;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          showtime_id?: string;
          checked_in_at?: string;
          checked_in_by?: string;
        };
      };
      ticket_import_batches: {
        Row: {
          id: string;
          created_by: string;
          total_items: number;
          imported_items: number;
          rejected_items: number;
          duplicate_items: number;
          status: string;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          created_by: string;
          total_items?: number;
          imported_items?: number;
          rejected_items?: number;
          duplicate_items?: number;
          status?: string;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          created_by?: string;
          total_items?: number;
          imported_items?: number;
          rejected_items?: number;
          duplicate_items?: number;
          status?: string;
          created_at?: string;
          completed_at?: string | null;
        };
      };
      ticket_import_items: {
        Row: {
          id: string;
          batch_id: string;
          image_url: string;
          image_sha256: string;
          qr_external_code: string | null;
          ocr_raw_text: string | null;
          parsed_ticket_number: string | null;
          parsed_customer_name: string | null;
          parsed_movie_title: string | null;
          parsed_branch_name: string | null;
          parsed_room_number: string | null;
          parsed_show_date: string | null;
          parsed_show_time: string | null;
          parsed_seats: string[] | null;
          parsed_quantity: number | null;
          parsed_source_type: string | null;
          confidence: number | null;
          warnings: string[] | null;
          status: string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          batch_id: string;
          image_url: string;
          image_sha256: string;
          qr_external_code?: string | null;
          ocr_raw_text?: string | null;
          parsed_ticket_number?: string | null;
          parsed_customer_name?: string | null;
          parsed_movie_title?: string | null;
          parsed_branch_name?: string | null;
          parsed_room_number?: string | null;
          parsed_show_date?: string | null;
          parsed_show_time?: string | null;
          parsed_seats?: string[] | null;
          parsed_quantity?: number | null;
          parsed_source_type?: string | null;
          confidence?: number | null;
          warnings?: string[] | null;
          status?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          batch_id?: string;
          image_url?: string;
          image_sha256?: string;
          qr_external_code?: string | null;
          ocr_raw_text?: string | null;
          parsed_ticket_number?: string | null;
          parsed_customer_name?: string | null;
          parsed_movie_title?: string | null;
          parsed_branch_name?: string | null;
          parsed_room_number?: string | null;
          parsed_show_date?: string | null;
          parsed_show_time?: string | null;
          parsed_seats?: string[] | null;
          parsed_quantity?: number | null;
          parsed_source_type?: string | null;
          confidence?: number | null;
          warnings?: string[] | null;
          status?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          old_values: Record<string, unknown> | null;
          new_values: Record<string, unknown> | null;
          ip_address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          old_values?: Record<string, unknown> | null;
          new_values?: Record<string, unknown> | null;
          ip_address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          old_values?: Record<string, unknown> | null;
          new_values?: Record<string, unknown> | null;
          ip_address?: string | null;
          created_at?: string;
        };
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
}
