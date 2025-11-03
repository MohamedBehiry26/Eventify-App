export interface Environment {
  production: boolean;
  supabaseUrl: string;
  supabaseKey: string;
}

export const environment: Environment = {
  production: false,
  supabaseUrl: 'https://udyfbqbdiffgplynthzo.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVkeWZicWJkaWZmZ3BseW50aHpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1MTc3NjAsImV4cCI6MjA3NzA5Mzc2MH0.OpLzKcklT9PUMJE8kjm9Mu42onjr3aFzd4XFWtIKzfE'
};
