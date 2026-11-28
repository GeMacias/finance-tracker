-- ==============================================================================
-- MIGRACIÓN SUPABASE: "MI BILLETERA"
-- Nuevas funcionalidades: Cuentas bancarias, billeteras, transferencias, índices y RLS
-- ==============================================================================

-- 1. Crear tabla de Cuentas Financieras
CREATE TABLE IF NOT EXISTS public.accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    bank_name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('corriente', 'vista', 'ahorro', 'digital', 'efectivo', 'otra')),
    initial_balance NUMERIC NOT NULL DEFAULT 0,
    color TEXT NOT NULL DEFAULT '#6366f1',
    icon TEXT NOT NULL DEFAULT 'wallet',
    is_archived BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar Row Level Security (RLS) en accounts
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS para accounts (Aislamiento total por usuario)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'accounts' AND policyname = 'Users can view their own accounts'
    ) THEN
        CREATE POLICY "Users can view their own accounts" 
        ON public.accounts FOR SELECT 
        USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'accounts' AND policyname = 'Users can insert their own accounts'
    ) THEN
        CREATE POLICY "Users can insert their own accounts" 
        ON public.accounts FOR INSERT 
        WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'accounts' AND policyname = 'Users can update their own accounts'
    ) THEN
        CREATE POLICY "Users can update their own accounts" 
        ON public.accounts FOR UPDATE 
        USING (auth.uid() = user_id) 
        WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'accounts' AND policyname = 'Users can delete their own accounts'
    ) THEN
        CREATE POLICY "Users can delete their own accounts" 
        ON public.accounts FOR DELETE 
        USING (auth.uid() = user_id);
    END IF;
END $$;

-- 2. Modificar tabla transactions para soportar cuentas y transferencias
-- Añadir account_id (cuenta origen / cuenta principal)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'transactions' AND column_name = 'account_id'
    ) THEN
        ALTER TABLE public.transactions 
        ADD COLUMN account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Añadir to_account_id (cuenta destino para transferencias)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'transactions' AND column_name = 'to_account_id'
    ) THEN
        ALTER TABLE public.transactions 
        ADD COLUMN to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Actualizar restricción CHECK de tipo de transacción para admitir 'transfer'
ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS transactions_type_check;
ALTER TABLE public.transactions ADD CONSTRAINT transactions_type_check 
    CHECK (type IN ('income', 'expense', 'transfer'));

-- 3. Crear índices para optimizar consultas frecuentes por usuario, fechas y cuentas
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id, is_archived);
CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON public.transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON public.transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_to_account_id ON public.transactions(to_account_id);

-- 4. Migración de datos existentes: Crear cuenta por defecto para usuarios con movimientos previos
DO $$
DECLARE
    u RECORD;
    new_acc_id UUID;
BEGIN
    -- Para cada usuario que ya tenga transacciones sin cuenta asignada:
    FOR u IN 
        SELECT DISTINCT user_id 
        FROM public.transactions 
        WHERE account_id IS NULL AND user_id IS NOT NULL
    LOOP
        -- Verificar si el usuario ya tiene alguna cuenta
        SELECT id INTO new_acc_id 
        FROM public.accounts 
        WHERE user_id = u.user_id 
        LIMIT 1;

        -- Si no tiene ninguna cuenta, creamos 'Billetera Principal'
        IF new_acc_id IS NULL THEN
            INSERT INTO public.accounts (user_id, name, bank_name, type, initial_balance, color, icon)
            VALUES (u.user_id, 'Billetera Principal', 'Efectivo', 'efectivo', 0, '#6366f1', 'wallet')
            RETURNING id INTO new_acc_id;
        END IF;

        -- Asignar los movimientos huérfanos a esta cuenta
        UPDATE public.transactions 
        SET account_id = new_acc_id 
        WHERE user_id = u.user_id AND account_id IS NULL;
    END LOOP;
END $$;

-- 5. Trigger opcional para mantener updated_at en accounts
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_accounts_updated_at ON public.accounts;
CREATE TRIGGER tr_accounts_updated_at
BEFORE UPDATE ON public.accounts
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();
