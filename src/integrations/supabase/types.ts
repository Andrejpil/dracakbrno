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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      battle_actions: {
        Row: {
          action_order: number
          created_at: string
          hero_id: string | null
          id: string
          kind: string
          result: NonNullable<Json>
          targets: NonNullable<Json>
          undo_snapshot: Json | null
          undone_at: string | null
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          action_order?: never
          created_at?: string
          hero_id?: string | null
          id: string
          kind: string
          result?: NonNullable<Json>
          targets: NonNullable<Json>
          undo_snapshot?: Json | null
          undone_at?: string | null
          user_id: string
          world_id: string
        }
        Update: {
          action_order?: never
          created_at?: string
          hero_id?: string | null
          id?: string
          kind?: string
          result?: NonNullable<Json>
          targets?: NonNullable<Json>
          undo_snapshot?: Json | null
          undone_at?: string | null
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "battle_actions_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      battle_monsters: {
        Row: {
          armor_defense: number
          armor_name: string
          attack: number
          battle_id: string
          cha: number
          combat_mode: string
          con: number
          created_at: string
          current_hp: number
          current_mp: number
          defense: number
          dex: number
          hp: number
          id: string
          image_url: string
          int: number
          killed_by: string | null
          level: number
          monster_id: string | null
          mp: number
          name: string
          shield_defense: number
          shield_name: string
          special: string
          str: number
          user_id: string
          weapon_damage: number
          weapon_defense: number
          weapon_name: string
          weapon_strength: number
          weapon_two_handed: boolean
          world_id: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          armor_defense?: number
          armor_name?: string
          attack?: number
          battle_id?: string
          cha?: number
          combat_mode?: string
          con?: number
          created_at?: string
          current_hp?: number
          current_mp?: number
          defense?: number
          dex?: number
          hp?: number
          id?: string
          image_url?: string
          int?: number
          killed_by?: string | null
          level?: number
          monster_id?: string | null
          mp?: number
          name: string
          shield_defense?: number
          shield_name?: string
          special?: string
          str?: number
          user_id: string
          weapon_damage?: number
          weapon_defense?: number
          weapon_name?: string
          weapon_strength?: number
          weapon_two_handed?: boolean
          world_id?: string
          xp_reward?: number
        }
        Update: {
          armor_defense?: number
          armor_name?: string
          attack?: number
          battle_id?: string
          cha?: number
          combat_mode?: string
          con?: number
          created_at?: string
          current_hp?: number
          current_mp?: number
          defense?: number
          dex?: number
          hp?: number
          id?: string
          image_url?: string
          int?: number
          killed_by?: string | null
          level?: number
          monster_id?: string | null
          mp?: number
          name?: string
          shield_defense?: number
          shield_name?: string
          special?: string
          str?: number
          user_id?: string
          weapon_damage?: number
          weapon_defense?: number
          weapon_name?: string
          weapon_strength?: number
          weapon_two_handed?: boolean
          world_id?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "battle_monsters_monster_id_fkey"
            columns: ["monster_id"]
            isOneToOne: false
            referencedRelation: "monsters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "battle_monsters_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      battle_state: {
        Row: {
          active_battle_id: string | null
          active_hero_id: string | null
          active_initiative_id: string | null
          id: boolean
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          active_battle_id?: string | null
          active_hero_id?: string | null
          active_initiative_id?: string | null
          id?: boolean
          updated_at?: string
          world_id?: string
        }
        Update: {
          active_battle_id?: string | null
          active_hero_id?: string | null
          active_initiative_id?: string | null
          id?: boolean
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "battle_state_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_special_days: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          end_day: number
          end_month: number
          id: string
          name: string
          recurring: boolean
          start_day: number
          start_month: number
          world_id: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          end_day: number
          end_month: number
          id?: string
          name: string
          recurring?: boolean
          start_day: number
          start_month: number
          world_id?: string
          year?: number | null
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          end_day?: number
          end_month?: number
          id?: string
          name?: string
          recurring?: boolean
          start_day?: number
          start_month?: number
          world_id?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_special_days_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_entries: {
        Row: {
          author_name: string | null
          content: string
          created_at: string
          entry_day: number
          entry_month: number
          entry_year: number
          id: string
          updated_at: string
          user_id: string
          visibility: Database["public"]["Enums"]["chronicle_visibility"]
          world_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          content: string
          created_at?: string
          entry_day: number
          entry_month: number
          entry_year: number
          id?: string
          updated_at?: string
          user_id: string
          visibility?: Database["public"]["Enums"]["chronicle_visibility"]
          world_id?: string
        }
        Update: {
          author_name?: string | null
          content?: string
          created_at?: string
          entry_day?: number
          entry_month?: number
          entry_year?: number
          id?: string
          updated_at?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["chronicle_visibility"]
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_entries_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      game_calendar: {
        Row: {
          current_day: number
          current_month: number
          current_year: number
          era_name: string
          id: boolean
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          current_day?: number
          current_month?: number
          current_year?: number
          era_name?: string
          id?: boolean
          updated_at?: string
          world_id?: string
        }
        Update: {
          current_day?: number
          current_month?: number
          current_year?: number
          era_name?: string
          id?: boolean
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_calendar_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      heroes: {
        Row: {
          bad_trait: number | null
          created_at: string
          experience: number
          good_trait: number | null
          id: string
          is_admin: boolean
          kills: number
          name: string
          profession: string
          race: string
          specialization: string
          total_damage: number
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          bad_trait?: number | null
          created_at?: string
          experience?: number
          good_trait?: number | null
          id?: string
          is_admin?: boolean
          kills?: number
          name: string
          profession?: string
          race: string
          specialization?: string
          total_damage?: number
          user_id: string
          world_id?: string
        }
        Update: {
          bad_trait?: number | null
          created_at?: string
          experience?: number
          good_trait?: number | null
          id?: string
          is_admin?: boolean
          kills?: number
          name?: string
          profession?: string
          race?: string
          specialization?: string
          total_damage?: number
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "heroes_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      info_folders: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          updated_at: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
          world_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "info_folders_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      info_link_suggestions: {
        Row: {
          created_at: string
          created_by: string
          id: string
          note_id: string
          reason: string
          status: string
          suggested_note_id: string
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          note_id: string
          reason?: string
          status?: string
          suggested_note_id: string
          updated_at?: string
          world_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          note_id?: string
          reason?: string
          status?: string
          suggested_note_id?: string
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "info_link_suggestions_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_link_suggestions_world_id_note_id_fkey"
            columns: ["world_id", "note_id"]
            isOneToOne: false
            referencedRelation: "info_notes"
            referencedColumns: ["world_id", "id"]
          },
          {
            foreignKeyName: "info_link_suggestions_world_id_suggested_note_id_fkey"
            columns: ["world_id", "suggested_note_id"]
            isOneToOne: false
            referencedRelation: "info_notes"
            referencedColumns: ["world_id", "id"]
          },
        ]
      }
      info_note_links: {
        Row: {
          created_at: string
          created_by: string
          id: string
          note_a_id: string
          note_b_id: string
          source: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          note_a_id: string
          note_b_id: string
          source?: string
          world_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          note_a_id?: string
          note_b_id?: string
          source?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "info_note_links_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_note_links_world_id_note_a_id_fkey"
            columns: ["world_id", "note_a_id"]
            isOneToOne: false
            referencedRelation: "info_notes"
            referencedColumns: ["world_id", "id"]
          },
          {
            foreignKeyName: "info_note_links_world_id_note_b_id_fkey"
            columns: ["world_id", "note_b_id"]
            isOneToOne: false
            referencedRelation: "info_notes"
            referencedColumns: ["world_id", "id"]
          },
        ]
      }
      info_notes: {
        Row: {
          content: string
          created_at: string
          folder_id: string
          id: string
          title: string
          updated_at: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          folder_id: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
          world_id: string
        }
        Update: {
          content?: string
          created_at?: string
          folder_id?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "info_notes_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_notes_world_id_folder_id_fkey"
            columns: ["world_id", "folder_id"]
            isOneToOne: false
            referencedRelation: "info_folders"
            referencedColumns: ["world_id", "id"]
          },
        ]
      }
      initiative_entries: {
        Row: {
          battle_monster_id: string | null
          created_at: string
          hero_id: string | null
          id: string
          name: string
          source: string
          value: number
          world_id: string
        }
        ComputedFields: never
        Insert: {
          battle_monster_id?: string | null
          created_at?: string
          hero_id?: string | null
          id?: string
          name: string
          source?: string
          value?: number
          world_id?: string
        }
        Update: {
          battle_monster_id?: string | null
          created_at?: string
          hero_id?: string | null
          id?: string
          name?: string
          source?: string
          value?: number
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "initiative_entries_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      map_beasts: {
        Row: {
          battle_id: string | null
          color: string
          created_at: string
          created_by: string
          current_hp: number
          hp: number
          id: string
          level: number
          map_id: string
          monster_id: string | null
          name: string
          notes: string
          reveal_radius: number
          revealed: boolean
          short_code: string
          stealth_mode: string
          token_size: number
          world_id: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          battle_id?: string | null
          color?: string
          created_at?: string
          created_by: string
          current_hp?: number
          hp?: number
          id?: string
          level?: number
          map_id: string
          monster_id?: string | null
          name?: string
          notes?: string
          reveal_radius?: number
          revealed?: boolean
          short_code?: string
          stealth_mode?: string
          token_size?: number
          world_id?: string
          x?: number
          y?: number
        }
        Update: {
          battle_id?: string | null
          color?: string
          created_at?: string
          created_by?: string
          current_hp?: number
          hp?: number
          id?: string
          level?: number
          map_id?: string
          monster_id?: string | null
          name?: string
          notes?: string
          reveal_radius?: number
          revealed?: boolean
          short_code?: string
          stealth_mode?: string
          token_size?: number
          world_id?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "map_beasts_map_id_fkey"
            columns: ["map_id"]
            isOneToOne: false
            referencedRelation: "maps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_beasts_monster_id_fkey"
            columns: ["monster_id"]
            isOneToOne: false
            referencedRelation: "monsters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_beasts_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      map_fog_reveals: {
        Row: {
          created_at: string
          id: string
          map_id: string
          radius: number
          user_id: string
          world_id: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          map_id: string
          radius?: number
          user_id: string
          world_id?: string
          x: number
          y: number
        }
        Update: {
          created_at?: string
          id?: string
          map_id?: string
          radius?: number
          user_id?: string
          world_id?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "map_fog_reveals_map_id_fkey"
            columns: ["map_id"]
            isOneToOne: false
            referencedRelation: "maps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_fog_reveals_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      map_points: {
        Row: {
          created_at: string
          description: string
          id: string
          label: string
          point_type: string
          route_id: string
          sort_order: number
          user_id: string
          world_id: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          label?: string
          point_type?: string
          route_id: string
          sort_order?: number
          user_id: string
          world_id?: string
          x: number
          y: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          label?: string
          point_type?: string
          route_id?: string
          sort_order?: number
          user_id?: string
          world_id?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "map_points_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "map_routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_points_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      map_routes: {
        Row: {
          color: string
          created_at: string
          id: string
          map_id: string | null
          name: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          map_id?: string | null
          name?: string
          user_id: string
          world_id?: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          map_id?: string | null
          name?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "map_routes_map_id_fkey"
            columns: ["map_id"]
            isOneToOne: false
            referencedRelation: "maps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_routes_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      map_settings: {
        Row: {
          created_at: string
          id: string
          map_id: string | null
          pixels_per_km: number
          speed_broom: number
          speed_horse: number
          speed_walk: number
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          map_id?: string | null
          pixels_per_km?: number
          speed_broom?: number
          speed_horse?: number
          speed_walk?: number
          user_id: string
          world_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          map_id?: string | null
          pixels_per_km?: number
          speed_broom?: number
          speed_horse?: number
          speed_walk?: number
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "map_settings_map_id_fkey"
            columns: ["map_id"]
            isOneToOne: false
            referencedRelation: "maps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_settings_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      map_tokens: {
        Row: {
          color: string
          created_at: string
          created_by: string
          icon: string
          id: string
          light_source: string
          map_id: string
          name: string
          notes: string
          owner_user_id: string | null
          reveal_radius: number
          world_id: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by: string
          icon?: string
          id?: string
          light_source?: string
          map_id: string
          name?: string
          notes?: string
          owner_user_id?: string | null
          reveal_radius?: number
          world_id?: string
          x?: number
          y?: number
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string
          icon?: string
          id?: string
          light_source?: string
          map_id?: string
          name?: string
          notes?: string
          owner_user_id?: string | null
          reveal_radius?: number
          world_id?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "map_tokens_map_id_fkey"
            columns: ["map_id"]
            isOneToOne: false
            referencedRelation: "maps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_tokens_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      maps: {
        Row: {
          created_at: string
          default_reveal_radius: number
          fog_enabled: boolean
          id: string
          image_url: string
          is_active: boolean
          name: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_reveal_radius?: number
          fog_enabled?: boolean
          id?: string
          image_url?: string
          is_active?: boolean
          name?: string
          user_id: string
          world_id?: string
        }
        Update: {
          created_at?: string
          default_reveal_radius?: number
          fog_enabled?: boolean
          id?: string
          image_url?: string
          is_active?: boolean
          name?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maps_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      monster_kills: {
        Row: {
          count: number
          id: string
          monster_name: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          id?: string
          monster_name: string
          user_id: string
          world_id?: string
        }
        Update: {
          count?: number
          id?: string
          monster_name?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "monster_kills_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      monsters: {
        Row: {
          armor_chances: NonNullable<Json>
          armor_item_id: string | null
          attack: number
          cha: number
          cha_max: number
          cha_min: number
          con: number
          con_max: number
          con_min: number
          created_at: string
          defense: number
          dex: number
          dex_max: number
          dex_min: number
          hp: number
          hp_multiplier: number
          id: string
          image_url: string
          int: number
          int_max: number
          int_min: number
          is_unique: boolean
          mp: number
          name: string
          shield_chances: NonNullable<Json>
          special: string
          str: number
          str_max: number
          str_min: number
          unarmed_damage: number
          unarmed_strength: number
          user_id: string
          weapon_chances: NonNullable<Json>
          weapon_item_ids: string[]
          world_id: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          armor_chances?: NonNullable<Json>
          armor_item_id?: string | null
          attack?: number
          cha?: number
          cha_max?: number
          cha_min?: number
          con?: number
          con_max?: number
          con_min?: number
          created_at?: string
          defense?: number
          dex?: number
          dex_max?: number
          dex_min?: number
          hp?: number
          hp_multiplier?: number
          id?: string
          image_url?: string
          int?: number
          int_max?: number
          int_min?: number
          is_unique?: boolean
          mp?: number
          name: string
          shield_chances?: NonNullable<Json>
          special?: string
          str?: number
          str_max?: number
          str_min?: number
          unarmed_damage?: number
          unarmed_strength?: number
          user_id: string
          weapon_chances?: NonNullable<Json>
          weapon_item_ids?: string[]
          world_id?: string
          xp_reward?: number
        }
        Update: {
          armor_chances?: NonNullable<Json>
          armor_item_id?: string | null
          attack?: number
          cha?: number
          cha_max?: number
          cha_min?: number
          con?: number
          con_max?: number
          con_min?: number
          created_at?: string
          defense?: number
          dex?: number
          dex_max?: number
          dex_min?: number
          hp?: number
          hp_multiplier?: number
          id?: string
          image_url?: string
          int?: number
          int_max?: number
          int_min?: number
          is_unique?: boolean
          mp?: number
          name?: string
          shield_chances?: NonNullable<Json>
          special?: string
          str?: number
          str_max?: number
          str_min?: number
          unarmed_damage?: number
          unarmed_strength?: number
          user_id?: string
          weapon_chances?: NonNullable<Json>
          weapon_item_ids?: string[]
          world_id?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "monsters_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      npc_name_races: {
        Row: {
          name_id: string
          race_id: string
        }
        ComputedFields: never
        Insert: {
          name_id: string
          race_id: string
        }
        Update: {
          name_id?: string
          race_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "npc_name_races_name_id_fkey"
            columns: ["name_id"]
            isOneToOne: false
            referencedRelation: "npc_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "npc_name_races_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "npc_races"
            referencedColumns: ["id"]
          },
        ]
      }
      npc_names: {
        Row: {
          created_at: string
          gender: string
          id: string
          part: string
          value: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gender: string
          id?: string
          part: string
          value: string
          world_id?: string
        }
        Update: {
          created_at?: string
          gender?: string
          id?: string
          part?: string
          value?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "npc_names_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      npc_races: {
        Row: {
          code: string
          created_at: string
          id: string
          label: string
          sort_order: number
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          world_id?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "npc_races_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      npcs: {
        Row: {
          created_at: string
          description: string
          id: string
          image_url: string
          location: string
          name: string
          relationship: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          location?: string
          name: string
          relationship?: string
          user_id: string
          world_id?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          location?: string
          name?: string
          relationship?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "npcs_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_availability_profiles: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          note: string | null
          rules: NonNullable<Json>
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
          note?: string | null
          rules?: NonNullable<Json>
          updated_at?: string
          world_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          note?: string | null
          rules?: NonNullable<Json>
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_availability_profiles_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_categories: {
        Row: {
          code: string
          created_at: string
          default_profile_id: string | null
          id: string
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          default_profile_id?: string | null
          id?: string
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          world_id: string
        }
        Update: {
          code?: string
          created_at?: string
          default_profile_id?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_categories_default_profile_id_fkey"
            columns: ["default_profile_id"]
            isOneToOne: false
            referencedRelation: "price_availability_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "price_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_categories_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_item_exceptions: {
        Row: {
          action: string
          created_at: string
          id: string
          item_id: string
          location_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          created_at?: string
          id?: string
          item_id: string
          location_id: string
          world_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          item_id?: string
          location_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_item_exceptions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "price_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_item_exceptions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "price_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_item_exceptions_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_item_locations: {
        Row: {
          created_at: string
          id: string
          item_id: string
          location_id: string
          override_modifier_pct: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          location_id: string
          override_modifier_pct?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          location_id?: string
          override_modifier_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "price_item_locations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "price_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_item_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "price_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      price_items: {
        Row: {
          armor_defense: number
          availability_mode: string
          availability_profile_id: string | null
          availability_type_codes: string[] | null
          base_price_copper: number
          category: string | null
          category_id: string | null
          code: string | null
          created_at: string
          id: string
          item_kind: string | null
          name: string
          note: string | null
          product_id: number | null
          unit: string | null
          updated_at: string
          weapon_damage: number
          weapon_defense: number
          weapon_handedness: string
          weapon_strength: number
          world_id: string
        }
        ComputedFields: never
        Insert: {
          armor_defense?: number
          availability_mode?: string
          availability_profile_id?: string | null
          availability_type_codes?: string[] | null
          base_price_copper?: number
          category?: string | null
          category_id?: string | null
          code?: string | null
          created_at?: string
          id?: string
          item_kind?: string | null
          name: string
          note?: string | null
          product_id?: number | null
          unit?: string | null
          updated_at?: string
          weapon_damage?: number
          weapon_defense?: number
          weapon_handedness?: string
          weapon_strength?: number
          world_id: string
        }
        Update: {
          armor_defense?: number
          availability_mode?: string
          availability_profile_id?: string | null
          availability_type_codes?: string[] | null
          base_price_copper?: number
          category?: string | null
          category_id?: string | null
          code?: string | null
          created_at?: string
          id?: string
          item_kind?: string | null
          name?: string
          note?: string | null
          product_id?: number | null
          unit?: string | null
          updated_at?: string
          weapon_damage?: number
          weapon_defense?: number
          weapon_handedness?: string
          weapon_strength?: number
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_items_availability_profile_id_fkey"
            columns: ["availability_profile_id"]
            isOneToOne: false
            referencedRelation: "price_availability_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "price_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_items_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_location_types: {
        Row: {
          code: string
          created_at: string
          default_modifier_pct: number
          id: string
          label: string
          sort_order: number
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          default_modifier_pct?: number
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
          world_id: string
        }
        Update: {
          code?: string
          created_at?: string
          default_modifier_pct?: number
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_location_types_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_locations: {
        Row: {
          code: string | null
          created_at: string
          id: string
          name: string
          note: string | null
          price_modifier_pct: number
          region: string | null
          size: number | null
          type: Database["public"]["Enums"]["price_location_type"]
          type_code: string | null
          updated_at: string
          uses_type_default: boolean
          wealth: number | null
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          id?: string
          name: string
          note?: string | null
          price_modifier_pct?: number
          region?: string | null
          size?: number | null
          type?: Database["public"]["Enums"]["price_location_type"]
          type_code?: string | null
          updated_at?: string
          uses_type_default?: boolean
          wealth?: number | null
          world_id: string
        }
        Update: {
          code?: string | null
          created_at?: string
          id?: string
          name?: string
          note?: string | null
          price_modifier_pct?: number
          region?: string | null
          size?: number | null
          type?: Database["public"]["Enums"]["price_location_type"]
          type_code?: string | null
          updated_at?: string
          uses_type_default?: boolean
          wealth?: number | null
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_locations_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_settlement_tag_map: {
        Row: {
          created_at: string
          location_id: string
          tag_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          location_id: string
          tag_id: string
          world_id: string
        }
        Update: {
          created_at?: string
          location_id?: string
          tag_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_settlement_tag_map_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "price_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_settlement_tag_map_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "price_settlement_tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_settlement_tag_map_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      price_settlement_tags: {
        Row: {
          code: string
          created_at: string
          id: string
          label: string
          sort_order: number
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
          world_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_settlement_tags_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          can_edit: boolean
          can_view: boolean
          id: string
          page: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          can_edit?: boolean
          can_view?: boolean
          id?: string
          page: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          can_edit?: boolean
          can_view?: boolean
          id?: string
          page?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      special_map_points: {
        Row: {
          created_at: string
          description: string
          id: string
          map_id: string | null
          name: string
          user_id: string
          visible_to_viewers: boolean
          world_id: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          map_id?: string | null
          name?: string
          user_id: string
          visible_to_viewers?: boolean
          world_id?: string
          x: number
          y: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          map_id?: string | null
          name?: string
          user_id?: string
          visible_to_viewers?: boolean
          world_id?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "special_map_points_map_id_fkey"
            columns: ["map_id"]
            isOneToOne: false
            referencedRelation: "maps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_map_points_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      traits: {
        Row: {
          created_at: string
          description: string
          id: string
          kind: string
          name: string
          number: number
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          kind: string
          name?: string
          number: number
          world_id?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          kind?: string
          name?: string
          number?: number
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "traits_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          chronicle_open_page: string
          chronicle_order: string
          created_at: string
          theme: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chronicle_open_page?: string
          chronicle_order?: string
          created_at?: string
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chronicle_open_page?: string
          chronicle_order?: string
          created_at?: string
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      world_economy: {
        Row: {
          active_state_code: string | null
          created_at: string
          custom_modifier_pct: number
          id: string
          state: Database["public"]["Enums"]["economy_state"]
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          active_state_code?: string | null
          created_at?: string
          custom_modifier_pct?: number
          id?: string
          state?: Database["public"]["Enums"]["economy_state"]
          updated_at?: string
          world_id: string
        }
        Update: {
          active_state_code?: string | null
          created_at?: string
          custom_modifier_pct?: number
          id?: string
          state?: Database["public"]["Enums"]["economy_state"]
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "world_economy_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: true
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      world_economy_states: {
        Row: {
          code: string
          created_at: string
          id: string
          label: string
          modifier_pct: number
          sort_order: number
          updated_at: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          label: string
          modifier_pct?: number
          sort_order?: number
          updated_at?: string
          world_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          label?: string
          modifier_pct?: number
          sort_order?: number
          updated_at?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "world_economy_states_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      world_members: {
        Row: {
          created_at: string
          member_role: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          member_role?: string
          user_id: string
          world_id: string
        }
        Update: {
          created_at?: string
          member_role?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "world_members_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      world_nicknames: {
        Row: {
          created_at: string
          nickname: string
          updated_at: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          nickname: string
          updated_at?: string
          user_id: string
          world_id: string
        }
        Update: {
          created_at?: string
          nickname?: string
          updated_at?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "world_nicknames_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      worlds: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      xp_archive: {
        Row: {
          amount: number
          created_at: string
          hero_id: string
          id: string
          note: string
          user_id: string
          world_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          hero_id: string
          id?: string
          note?: string
          user_id: string
          world_id?: string
        }
        Update: {
          amount?: number
          created_at?: string
          hero_id?: string
          id?: string
          note?: string
          user_id?: string
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "xp_archive_hero_id_fkey"
            columns: ["hero_id"]
            isOneToOne: false
            referencedRelation: "heroes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xp_archive_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_default_role: {
        Args: { p_user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      battle_apply_action: {
        Args: {
          _action_id: string
          _hero_id: string
          _kind: string
          _targets: Json
          _world_id: string
        }
        Returns: Json
      }
      battle_apply_action_core: {
        Args: {
          _action_id: string
          _hero_id: string
          _kind: string
          _targets: Json
          _world_id: string
        }
        Returns: Json
      }
      battle_capture_undo: {
        Args: {
          _hero_id: string
          _targets: Json
          _user_id: string
          _world_id: string
        }
        Returns: Json
      }
      battle_last_undoable_attack: {
        Args: { _world_id: string }
        Returns: string
      }
      battle_undo_attack: {
        Args: { _action_id: string; _world_id: string }
        Returns: Json
      }
      can_write_data: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      info_accept_link_suggestion: {
        Args: { _suggestion_id: string }
        Returns: string
      }
      info_dismiss_link_suggestion: {
        Args: { _suggestion_id: string }
        Returns: undefined
      }
      info_unlink_notes: { Args: { _link_id: string }; Returns: undefined }
      is_world_editor: {
        Args: { _user_id: string; _world_id: string }
        Returns: boolean
      }
      is_world_member: {
        Args: { _user_id: string; _world_id: string }
        Returns: boolean
      }
      is_world_owner: {
        Args: { _user_id: string; _world_id: string }
        Returns: boolean
      }
      price_bulk_item_exceptions: {
        Args: {
          _action: string
          _category_id: string
          _ids: string[]
          _location_ids: string[]
          _mode_filter: string
          _search: string
          _world_id: string
        }
        Returns: number
      }
      price_bulk_tag_settlements: {
        Args: {
          _add: boolean
          _location_ids: string[]
          _tag_id: string
          _world_id: string
        }
        Returns: number
      }
      price_bulk_update_items: {
        Args: {
          _category_id: string
          _ids: string[]
          _mode_filter: string
          _patch: Json
          _search: string
          _world_id: string
        }
        Returns: number
      }
      price_item_availability_count: {
        Args: { _item_id: string }
        Returns: {
          matched: number
          total: number
        }[]
      }
      price_item_available: {
        Args: { _item_id: string; _location_id: string }
        Returns: {
          available: boolean
          source: string
        }[]
      }
      price_item_profile: {
        Args: { _item_id: string }
        Returns: {
          profile_id: string
          source: string
        }[]
      }
      price_item_settlements: {
        Args: { _item_id: string }
        Returns: {
          location_id: string
          name: string
          source: string
        }[]
      }
      price_profile_preview: {
        Args: { _profile_id: string }
        Returns: {
          matched: number
          total: number
        }[]
      }
      price_profile_settlements: {
        Args: { _profile_id: string }
        Returns: {
          code: string
          location_id: string
          name: string
        }[]
      }
      pricing_slug: { Args: { _txt: string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "editor" | "viewer"
      chronicle_visibility: "all" | "staff_only"
      economy_state:
        | "normal"
        | "mobilization"
        | "war"
        | "famine"
        | "plague"
        | "festival"
        | "trade_boom"
        | "embargo"
        | "custom"
      price_location_type:
        | "city"
        | "town"
        | "village"
        | "hamlet"
        | "fortress"
        | "market"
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
    Enums: {
      app_role: ["admin", "editor", "viewer"],
      chronicle_visibility: ["all", "staff_only"],
      economy_state: [
        "normal",
        "mobilization",
        "war",
        "famine",
        "plague",
        "festival",
        "trade_boom",
        "embargo",
        "custom",
      ],
      price_location_type: [
        "city",
        "town",
        "village",
        "hamlet",
        "fortress",
        "market",
      ],
    },
  },
} as const
