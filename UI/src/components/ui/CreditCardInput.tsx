import { useState } from 'react';
import clsx from 'clsx';
import { detectCardBrand, formatCardNumber, formatExpiry } from '../../hooks/useCardDetection';
import { isValidLuhn } from '../../utils/luhn';
import type { CardFormData } from '../../types';

// ─── Brand Logos ──────────────────────────────────────────────────────────────

function VisaLogo() {
  return (
    <svg viewBox="0 0 48 16" className="h-4 w-auto" aria-label="VISA">
      <text
        x="0"
        y="13"
        fontFamily="Arial, sans-serif"
        fontWeight="bold"
        fontSize="16"
        fill="#1A1F71"
        letterSpacing="-1"
      >
        VISA
      </text>
    </svg>
  );
}

function MastercardLogo() {
  return (
    <svg viewBox="0 0 40 26" className="h-4 w-auto" aria-label="Mastercard">
      <circle cx="15" cy="13" r="13" fill="#EB001B" />
      <circle cx="25" cy="13" r="13" fill="#F79E1B" />
      <path
        d="M20 4.8a13 13 0 0 1 0 16.4A13 13 0 0 1 20 4.8z"
        fill="#FF5F00"
      />
    </svg>
  );
}

// ─── Live Card Preview ────────────────────────────────────────────────────────

interface CardPreviewProps {
  card: CardFormData;
  isFlipped: boolean;
}

function CardPreview({ card, isFlipped }: CardPreviewProps) {
  const brand = detectCardBrand(card.number);
  const masked = card.number.padEnd(19, '•').replace(/(.{4})/g, '$1 ').trim();
  const [expM, expY] = card.expiry.split('/');

  return (
    <div className="card-scene w-full max-w-[320px] mx-auto h-44">
      <div className={clsx('card-inner w-full h-full', { 'is-flipped': isFlipped })}>
        {/* Front */}
        <div
          className="card-face w-full h-full rounded-2xl p-5 flex flex-col justify-between"
          style={{
            background:
              'linear-gradient(135deg, #243042 0%, #1a2332 50%, #0f1623 100%)',
            boxShadow:
              '0 0 0 1px rgba(250,250,247,0.10), 0 12px 32px rgba(0,0,0,0.5)',
          }}
        >
          <div className="flex items-start justify-between">
            {/* Chip */}
            <div
              className="w-9 h-7 rounded-md border border-vault-gold/30"
              style={{
                background:
                  'linear-gradient(135deg, rgba(217,119,6,0.4) 0%, rgba(217,119,6,0.15) 100%)',
              }}
            />
            {brand === 'VISA' && (
              <div className="bg-ivory/90 rounded px-1.5 py-0.5">
                <VisaLogo />
              </div>
            )}
            {brand === 'MASTERCARD' && (
              <div className="bg-white/10 rounded px-1 py-0.5">
                <MastercardLogo />
              </div>
            )}
            {!brand && (
              <span className="text-ivory-faint text-xs font-mono">••••</span>
            )}
          </div>

          <div>
            <p className="font-mono text-lg tracking-widest text-ivory mb-3 tabular-nums">
              {masked}
            </p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-ivory-faint text-[9px] uppercase tracking-wider mb-0.5">
                  Titular
                </p>
                <p className="text-ivory-secondary text-sm font-medium truncate max-w-[160px]">
                  {card.holder || '•••••••••'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-ivory-faint text-[9px] uppercase tracking-wider mb-0.5">
                  Vence
                </p>
                <p className="text-ivory-secondary text-sm font-mono tabular-nums">
                  {expM || '••'}/{expY || '••'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Back */}
        <div
          className="card-back card-face w-full h-full rounded-2xl overflow-hidden flex flex-col justify-center"
          style={{
            background:
              'linear-gradient(135deg, #1a2332 0%, #0f1623 100%)',
            boxShadow:
              '0 0 0 1px rgba(250,250,247,0.10), 0 12px 32px rgba(0,0,0,0.5)',
          }}
        >
          {/* Magnetic stripe */}
          <div className="w-full h-10 bg-midnight mt-6" />
          <div className="px-5 mt-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-8 bg-ivory/90 rounded" />
              <div className="w-14 h-8 bg-midnight-200 border border-vault-strong rounded flex items-center justify-center">
                <span className="font-mono text-xs text-ivory-secondary tabular-nums">
                  {card.cvv || '•••'}
                </span>
              </div>
            </div>
            <p className="text-ivory-faint text-[9px] text-right mt-1">CVV</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

function Field({ label, error, className, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-ivory-muted uppercase tracking-wider">
        {label}
      </label>
      <input
        className={clsx(
          'w-full px-3 py-2.5 bg-midnight-200 border rounded-xl text-sm text-ivory',
          'placeholder-ivory-faint font-mono tabular-nums',
          'focus:outline-none focus:ring-2 focus:ring-vault-gold/30 focus:border-vault-gold/40',
          'transition-colors',
          error
            ? 'border-vault-crimson/50'
            : 'border-vault-strong hover:border-vault-stronger',
          className,
        )}
        {...props}
      />
      {error && (
        <p className="text-vault-crimson text-xs mt-0.5">{error}</p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface Props {
  value: CardFormData;
  onChange: (card: CardFormData) => void;
  errors?: Partial<Record<keyof CardFormData, string>>;
}

export default function CreditCardInput({ value, onChange, errors = {} }: Props) {
  const [cvvFocus, setCvvFocus] = useState(false);

  const set = (field: keyof CardFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, [field]: e.target.value });
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    onChange({ ...value, number: formatted });
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiry(e.target.value);
    onChange({ ...value, expiry: formatted });
  };

  const [luhnError, setLuhnError] = useState<string | undefined>();

  const handleNumberBlur = () => {
    const raw = value.number.replace(/\s/g, '');
    if (raw.length >= 13 && !isValidLuhn(raw)) {
      setLuhnError('Número de tarjeta inválido');
    } else {
      setLuhnError(undefined);
    }
  };

  return (
    <div className="space-y-4">
      <CardPreview card={value} isFlipped={cvvFocus} />

      <div className="space-y-3">
        <Field
          label="Número de tarjeta"
          placeholder="0000 0000 0000 0000"
          value={value.number}
          onChange={handleNumberChange}
          onBlur={handleNumberBlur}
          maxLength={19}
          inputMode="numeric"
          error={luhnError ?? errors.number}
        />

        <Field
          label="Titular"
          placeholder="Nombre en la tarjeta"
          value={value.holder}
          onChange={set('holder')}
          className="font-sans"
          error={errors.holder}
          autoComplete="cc-name"
        />

        <div className="grid grid-cols-2 gap-3">
          <Field
            label="MM/AA"
            placeholder="12/29"
            value={value.expiry}
            onChange={handleExpiryChange}
            maxLength={5}
            inputMode="numeric"
            error={errors.expiry}
            autoComplete="cc-exp"
          />
          <Field
            label="CVV"
            placeholder="•••"
            value={value.cvv}
            onChange={set('cvv')}
            maxLength={4}
            inputMode="numeric"
            type="password"
            onFocus={() => setCvvFocus(true)}
            onBlur={() => setCvvFocus(false)}
            error={errors.cvv}
            autoComplete="cc-csc"
          />
        </div>
      </div>
    </div>
  );
}
