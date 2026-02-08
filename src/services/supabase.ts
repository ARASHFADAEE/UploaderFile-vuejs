import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fprgepvmzihuvyehssht.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwcmdlcHZtemlodXZ5ZWhzc2h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1NDczNjQsImV4cCI6MjA4NjEyMzM2NH0.dOBgGfND-m2Zs2VUaB2my1lwIdzo4nPkyA3lszQXtX0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
