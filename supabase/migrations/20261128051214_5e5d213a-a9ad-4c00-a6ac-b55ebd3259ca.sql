ALTER TABLE public.user_credits ADD COLUMN IF NOT EXISTS welcome_balance integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.handle_new_user_credits() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE created_user uuid;
BEGIN
  INSERT INTO public.user_credits(user_id, welcome_balance)
  VALUES (NEW.id, 100)
  ON CONFLICT (user_id) DO NOTHING
  RETURNING user_id INTO created_user;

  IF created_user IS NOT NULL THEN
    INSERT INTO public.credit_ledger(user_id, action, amount)
    VALUES (NEW.id, 'signup_welcome', 100);
  END IF;

  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.spend_credits(p_action text) RETURNS public.user_credits
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.user_credits; cost integer; take integer; left_ integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  cost := public.credit_cost(p_action);
  IF cost IS NULL THEN RAISE EXCEPTION 'unknown_action'; END IF;
  r := public.refresh_credits(auth.uid());
  IF r.daily_balance + r.monthly_balance + r.welcome_balance + r.topup_balance < cost THEN
    RAISE EXCEPTION 'insufficient_credits';
  END IF;

  left_ := cost;
  take := least(left_, r.daily_balance); r.daily_balance := r.daily_balance - take; left_ := left_ - take;
  take := least(left_, r.monthly_balance); r.monthly_balance := r.monthly_balance - take; left_ := left_ - take;
  take := least(left_, r.welcome_balance); r.welcome_balance := r.welcome_balance - take; left_ := left_ - take;
  r.topup_balance := r.topup_balance - left_;

  UPDATE public.user_credits
  SET daily_balance = r.daily_balance,
      monthly_balance = r.monthly_balance,
      welcome_balance = r.welcome_balance,
      topup_balance = r.topup_balance,
      updated_at = now()
  WHERE user_id = auth.uid()
  RETURNING * INTO r;

  INSERT INTO public.credit_ledger(user_id, action, amount)
  VALUES (auth.uid(), p_action, -cost);
  RETURN r;
END $$;