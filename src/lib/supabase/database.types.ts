export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      allergens: {
        Row: {
          code: string
          created_at: string
          details: string | null
          id: string
          is_active: boolean
          legal_reference: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          details?: string | null
          id?: string
          is_active?: boolean
          legal_reference?: string
          name: string
          sort_order: number
        }
        Update: {
          code?: string
          created_at?: string
          details?: string | null
          id?: string
          is_active?: boolean
          legal_reference?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      data_retention_policies: {
        Row: {
          automatic_delete: boolean
          data_type: string
          id: string
          policy_note: string | null
          requires_manual_review: boolean
          retention_interval: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          automatic_delete?: boolean
          data_type: string
          id?: string
          policy_note?: string | null
          requires_manual_review?: boolean
          retention_interval?: string | null
          updated_at?: string
        }
        Update: {
          automatic_delete?: boolean
          data_type?: string
          id?: string
          policy_note?: string | null
          requires_manual_review?: boolean
          retention_interval?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      haccp_corrections: {
        Row: {
          corrected_at: string
          corrected_by_label: string
          corrected_fields: NonNullable<Json>
          correction_reason: string
          id: string
          record_id: string
        }
        ComputedFields: never
        Insert: {
          corrected_at?: string
          corrected_by_label: string
          corrected_fields: NonNullable<Json>
          correction_reason: string
          id?: string
          record_id: string
        }
        Update: {
          corrected_at?: string
          corrected_by_label?: string
          corrected_fields?: NonNullable<Json>
          correction_reason?: string
          id?: string
          record_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "haccp_corrections_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "haccp_records"
            referencedColumns: ["id"]
          },
        ]
      }
      haccp_records: {
        Row: {
          corrective_action: string | null
          created_at: string
          details: string | null
          equipment_id: string | null
          expected_max: number | null
          expected_min: number | null
          id: string
          measured_value: number | null
          measurement_unit: string | null
          product_batch_id: string | null
          record_type: string
          recorded_at: string
          recorded_by_label: string
          result_status: string
        }
        ComputedFields: never
        Insert: {
          corrective_action?: string | null
          created_at?: string
          details?: string | null
          equipment_id?: string | null
          expected_max?: number | null
          expected_min?: number | null
          id?: string
          measured_value?: number | null
          measurement_unit?: string | null
          product_batch_id?: string | null
          record_type: string
          recorded_at?: string
          recorded_by_label: string
          result_status: string
        }
        Update: {
          corrective_action?: string | null
          created_at?: string
          details?: string | null
          equipment_id?: string | null
          expected_max?: number | null
          expected_min?: number | null
          id?: string
          measured_value?: number | null
          measurement_unit?: string | null
          product_batch_id?: string | null
          record_type?: string
          recorded_at?: string
          recorded_by_label?: string
          result_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "haccp_records_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "kitchen_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "haccp_records_product_batch_id_fkey"
            columns: ["product_batch_id"]
            isOneToOne: false
            referencedRelation: "product_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      kitchen_areas: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          floorplan_asset_path: string | null
          id: string
          is_active: boolean
          name: string
          parent_area_id: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          floorplan_asset_path?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_area_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          floorplan_asset_path?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_area_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kitchen_areas_parent_area_id_fkey"
            columns: ["parent_area_id"]
            isOneToOne: false
            referencedRelation: "kitchen_areas"
            referencedColumns: ["id"]
          },
        ]
      }
      kitchen_board_items: {
        Row: {
          assigned_to_label: string | null
          completed_at: string | null
          created_at: string
          created_by_label: string | null
          description: string | null
          due_at: string | null
          id: string
          item_status: string
          item_type: string
          product_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to_label?: string | null
          completed_at?: string | null
          created_at?: string
          created_by_label?: string | null
          description?: string | null
          due_at?: string | null
          id?: string
          item_status?: string
          item_type?: string
          product_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to_label?: string | null
          completed_at?: string | null
          created_at?: string
          created_by_label?: string | null
          description?: string | null
          due_at?: string | null
          id?: string
          item_status?: string
          item_type?: string
          product_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kitchen_board_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      kitchen_equipment: {
        Row: {
          area_id: string | null
          code: string
          created_at: string
          equipment_type: string
          haccp_monitoring_enabled: boolean
          id: string
          is_active: boolean
          manufacturer: string | null
          model: string | null
          name: string
          notes: string | null
          svg_element_id: string | null
          temperature_check_interval_minutes: number | null
          temperature_max_c: number | null
          temperature_min_c: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          code: string
          created_at?: string
          equipment_type: string
          haccp_monitoring_enabled?: boolean
          id?: string
          is_active?: boolean
          manufacturer?: string | null
          model?: string | null
          name: string
          notes?: string | null
          svg_element_id?: string | null
          temperature_check_interval_minutes?: number | null
          temperature_max_c?: number | null
          temperature_min_c?: number | null
          updated_at?: string
        }
        Update: {
          area_id?: string | null
          code?: string
          created_at?: string
          equipment_type?: string
          haccp_monitoring_enabled?: boolean
          id?: string
          is_active?: boolean
          manufacturer?: string | null
          model?: string | null
          name?: string
          notes?: string | null
          svg_element_id?: string | null
          temperature_check_interval_minutes?: number | null
          temperature_max_c?: number | null
          temperature_min_c?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kitchen_equipment_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "kitchen_areas"
            referencedColumns: ["id"]
          },
        ]
      }
      mep_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by_label: string | null
          expires_at: string
          id: string
          run_status: string
          service_date: string
          started_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by_label?: string | null
          expires_at?: string
          id?: string
          run_status?: string
          service_date?: string
          started_at?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by_label?: string | null
          expires_at?: string
          id?: string
          run_status?: string
          service_date?: string
          started_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      mep_tasks: {
        Row: {
          area_id: string | null
          assigned_to_label: string | null
          completed_at: string | null
          completed_by_label: string | null
          created_at: string
          description: string | null
          id: string
          recipe_id: string | null
          run_id: string
          sort_order: number
          task_status: string
          template_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          assigned_to_label?: string | null
          completed_at?: string | null
          completed_by_label?: string | null
          created_at?: string
          description?: string | null
          id?: string
          recipe_id?: string | null
          run_id: string
          sort_order?: number
          task_status?: string
          template_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          area_id?: string | null
          assigned_to_label?: string | null
          completed_at?: string | null
          completed_by_label?: string | null
          created_at?: string
          description?: string | null
          id?: string
          recipe_id?: string | null
          run_id?: string
          sort_order?: number
          task_status?: string
          template_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mep_tasks_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "kitchen_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mep_tasks_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mep_tasks_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "mep_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mep_tasks_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "mep_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      mep_templates: {
        Row: {
          area_id: string | null
          created_at: string
          description: string | null
          frequency: string
          id: string
          is_active: boolean
          lead_days: number
          recipe_id: string | null
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          created_at?: string
          description?: string | null
          frequency?: string
          id?: string
          is_active?: boolean
          lead_days?: number
          recipe_id?: string | null
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          area_id?: string | null
          created_at?: string
          description?: string | null
          frequency?: string
          id?: string
          is_active?: boolean
          lead_days?: number
          recipe_id?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mep_templates_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "kitchen_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mep_templates_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      product_allergens: {
        Row: {
          allergen_id: string
          checked_at: string | null
          checked_by_label: string | null
          created_at: string
          notes: string | null
          presence: string
          product_id: string
          source_reference: string | null
          updated_at: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          allergen_id: string
          checked_at?: string | null
          checked_by_label?: string | null
          created_at?: string
          notes?: string | null
          presence: string
          product_id: string
          source_reference?: string | null
          updated_at?: string
          verification_status?: string
        }
        Update: {
          allergen_id?: string
          checked_at?: string | null
          checked_by_label?: string | null
          created_at?: string
          notes?: string | null
          presence?: string
          product_id?: string
          source_reference?: string | null
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_allergens_allergen_id_fkey"
            columns: ["allergen_id"]
            isOneToOne: false
            referencedRelation: "allergens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_allergens_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_batches: {
        Row: {
          batch_status: string
          created_at: string
          frozen_at: string | null
          id: string
          lot_number: string | null
          notes: string | null
          opened_at: string | null
          prepared_at: string | null
          product_id: string
          quantity: number | null
          quantity_unit: string | null
          received_at: string | null
          recorded_by_label: string | null
          storage_location_id: string | null
          supplier_name: string | null
          thawed_at: string | null
          updated_at: string
          use_by_date: string | null
        }
        ComputedFields: never
        Insert: {
          batch_status?: string
          created_at?: string
          frozen_at?: string | null
          id?: string
          lot_number?: string | null
          notes?: string | null
          opened_at?: string | null
          prepared_at?: string | null
          product_id: string
          quantity?: number | null
          quantity_unit?: string | null
          received_at?: string | null
          recorded_by_label?: string | null
          storage_location_id?: string | null
          supplier_name?: string | null
          thawed_at?: string | null
          updated_at?: string
          use_by_date?: string | null
        }
        Update: {
          batch_status?: string
          created_at?: string
          frozen_at?: string | null
          id?: string
          lot_number?: string | null
          notes?: string | null
          opened_at?: string | null
          prepared_at?: string | null
          product_id?: string
          quantity?: number | null
          quantity_unit?: string | null
          received_at?: string | null
          recorded_by_label?: string | null
          storage_location_id?: string | null
          supplier_name?: string | null
          thawed_at?: string | null
          updated_at?: string
          use_by_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_batches_storage_location_id_fkey"
            columns: ["storage_location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          base_unit: string
          created_at: string
          default_storage_location_id: string | null
          id: string
          is_active: boolean
          minimum_stock: number | null
          name: string
          notes: string | null
          product_category: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_unit?: string
          created_at?: string
          default_storage_location_id?: string | null
          id?: string
          is_active?: boolean
          minimum_stock?: number | null
          name: string
          notes?: string | null
          product_category?: string
          updated_at?: string
        }
        Update: {
          base_unit?: string
          created_at?: string
          default_storage_location_id?: string | null
          id?: string
          is_active?: boolean
          minimum_stock?: number | null
          name?: string
          notes?: string | null
          product_category?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_default_storage_location_id_fkey"
            columns: ["default_storage_location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_allergens: {
        Row: {
          allergen_id: string
          checked_at: string | null
          checked_by_label: string | null
          created_at: string
          notes: string | null
          presence: string
          recipe_id: string
          source_reference: string | null
          updated_at: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          allergen_id: string
          checked_at?: string | null
          checked_by_label?: string | null
          created_at?: string
          notes?: string | null
          presence: string
          recipe_id: string
          source_reference?: string | null
          updated_at?: string
          verification_status?: string
        }
        Update: {
          allergen_id?: string
          checked_at?: string | null
          checked_by_label?: string | null
          created_at?: string
          notes?: string | null
          presence?: string
          recipe_id?: string
          source_reference?: string | null
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_allergens_allergen_id_fkey"
            columns: ["allergen_id"]
            isOneToOne: false
            referencedRelation: "allergens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_allergens_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_ingredients: {
        Row: {
          component_recipe_id: string | null
          created_at: string
          id: string
          preparation_note: string | null
          product_id: string | null
          quantity: number | null
          recipe_id: string
          sort_order: number
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          component_recipe_id?: string | null
          created_at?: string
          id?: string
          preparation_note?: string | null
          product_id?: string | null
          quantity?: number | null
          recipe_id: string
          sort_order?: number
          unit?: string | null
        }
        Update: {
          component_recipe_id?: string | null
          created_at?: string
          id?: string
          preparation_note?: string | null
          product_id?: string | null
          quantity?: number | null
          recipe_id?: string
          sort_order?: number
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_component_recipe_id_fkey"
            columns: ["component_recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_steps: {
        Row: {
          attention_note: string | null
          created_at: string
          equipment_id: string | null
          expected_minutes: number | null
          id: string
          instructions: string
          photo_path: string | null
          recipe_id: string
          step_number: number
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attention_note?: string | null
          created_at?: string
          equipment_id?: string | null
          expected_minutes?: number | null
          id?: string
          instructions: string
          photo_path?: string | null
          recipe_id: string
          step_number: number
          title?: string | null
          updated_at?: string
        }
        Update: {
          attention_note?: string | null
          created_at?: string
          equipment_id?: string | null
          expected_minutes?: number | null
          id?: string
          instructions?: string
          photo_path?: string | null
          recipe_id?: string
          step_number?: number
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_steps_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "kitchen_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_steps_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          allergen_review_status: string
          allergen_reviewed_at: string | null
          allergen_reviewed_by_label: string | null
          baking_minutes: number | null
          category: string | null
          created_at: string
          description: string | null
          food_safety_notes: string | null
          id: string
          name: string
          photo_path: string | null
          preparation_minutes: number | null
          recipe_status: string
          recipe_type: string
          resting_minutes: number | null
          storage_location_id: string | null
          updated_at: string
          yield_quantity: number | null
          yield_unit: string | null
        }
        ComputedFields: never
        Insert: {
          allergen_review_status?: string
          allergen_reviewed_at?: string | null
          allergen_reviewed_by_label?: string | null
          baking_minutes?: number | null
          category?: string | null
          created_at?: string
          description?: string | null
          food_safety_notes?: string | null
          id?: string
          name: string
          photo_path?: string | null
          preparation_minutes?: number | null
          recipe_status?: string
          recipe_type: string
          resting_minutes?: number | null
          storage_location_id?: string | null
          updated_at?: string
          yield_quantity?: number | null
          yield_unit?: string | null
        }
        Update: {
          allergen_review_status?: string
          allergen_reviewed_at?: string | null
          allergen_reviewed_by_label?: string | null
          baking_minutes?: number | null
          category?: string | null
          created_at?: string
          description?: string | null
          food_safety_notes?: string | null
          id?: string
          name?: string
          photo_path?: string | null
          preparation_minutes?: number | null
          recipe_status?: string
          recipe_type?: string
          resting_minutes?: number | null
          storage_location_id?: string | null
          updated_at?: string
          yield_quantity?: number | null
          yield_unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recipes_storage_location_id_fkey"
            columns: ["storage_location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      soup_suggestions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          idea_status: string
          linked_recipe_id: string | null
          notes: string | null
          selected_for_week: string | null
          suggested_by_label: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          idea_status?: string
          linked_recipe_id?: string | null
          notes?: string | null
          selected_for_week?: string | null
          suggested_by_label?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          idea_status?: string
          linked_recipe_id?: string | null
          notes?: string | null
          selected_for_week?: string | null
          suggested_by_label?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "soup_suggestions_linked_recipe_id_fkey"
            columns: ["linked_recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_locations: {
        Row: {
          area_id: string
          code: string | null
          created_at: string
          description: string | null
          equipment_id: string | null
          id: string
          is_active: boolean
          name: string
          parent_location_id: string | null
          shelf_label: string | null
          sort_order: number
          svg_element_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          code?: string | null
          created_at?: string
          description?: string | null
          equipment_id?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_location_id?: string | null
          shelf_label?: string | null
          sort_order?: number
          svg_element_id?: string | null
          updated_at?: string
        }
        Update: {
          area_id?: string
          code?: string | null
          created_at?: string
          description?: string | null
          equipment_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_location_id?: string | null
          shelf_label?: string | null
          sort_order?: number
          svg_element_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "storage_locations_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "kitchen_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "storage_locations_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "kitchen_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "storage_locations_parent_location_id_fkey"
            columns: ["parent_location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_menu_items: {
        Row: {
          created_at: string
          description: string | null
          display_name: string | null
          id: string
          price: number | null
          recipe_id: string | null
          service_date: string
          service_slot: string
          sort_order: number
          updated_at: string
          weekly_menu_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_name?: string | null
          id?: string
          price?: number | null
          recipe_id?: string | null
          service_date: string
          service_slot?: string
          sort_order?: number
          updated_at?: string
          weekly_menu_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string | null
          id?: string
          price?: number | null
          recipe_id?: string | null
          service_date?: string
          service_slot?: string
          sort_order?: number
          updated_at?: string
          weekly_menu_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_menu_items_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_menu_items_weekly_menu_id_fkey"
            columns: ["weekly_menu_id"]
            isOneToOne: false
            referencedRelation: "weekly_menus"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_menus: {
        Row: {
          created_at: string
          created_by_label: string | null
          id: string
          menu_status: string
          notes: string | null
          published_at: string | null
          title: string
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_label?: string | null
          id?: string
          menu_status?: string
          notes?: string | null
          published_at?: string | null
          title?: string
          updated_at?: string
          week_start: string
        }
        Update: {
          created_at?: string
          created_by_label?: string | null
          id?: string
          menu_status?: string
          notes?: string | null
          published_at?: string | null
          title?: string
          updated_at?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
