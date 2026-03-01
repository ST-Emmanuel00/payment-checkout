import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStore } from '../../test/renderWithStore';
import Step4Result from './Step4Result';

describe('Step4Result', () => {
  describe('APPROVED result', () => {
    it('shows "Pago aprobado" heading', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'APPROVED' } });
      expect(screen.getByText('Pago aprobado')).toBeInTheDocument();
    });

    it('shows success message', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'APPROVED' } });
      expect(screen.getByText(/procesada exitosamente/i)).toBeInTheDocument();
    });

    it('shows "Continuar" button', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'APPROVED' } });
      expect(screen.getByRole('button', { name: /continuar/i })).toBeInTheDocument();
    });

    it('shows the transaction ID', () => {
      renderWithStore(<Step4Result />, {
        checkout: { transactionResult: 'APPROVED', transactionId: 'tx-abc-123' },
      });
      expect(screen.getByText('tx-abc-123')).toBeInTheDocument();
    });

    it('"Continuar" dispatches setStep(5)', async () => {
      const user = userEvent.setup({ delay: null });
      const { store } = renderWithStore(<Step4Result />, {
        checkout: { transactionResult: 'APPROVED' },
      });
      await user.click(screen.getByRole('button', { name: /continuar/i }));
      expect(store.getState().checkout.step).toBe(5);
    });
  });

  describe('DECLINED result', () => {
    it('shows "Pago rechazado" heading', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'DECLINED' } });
      expect(screen.getByText('Pago rechazado')).toBeInTheDocument();
    });

    it('shows "Intentar nuevamente" button', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'DECLINED' } });
      expect(screen.getByRole('button', { name: /intentar nuevamente/i })).toBeInTheDocument();
    });

    it('shows "Volver al inicio" button', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'DECLINED' } });
      expect(screen.getByRole('button', { name: /volver al inicio/i })).toBeInTheDocument();
    });

    it('"Intentar nuevamente" dispatches setStep(2)', async () => {
      const user = userEvent.setup({ delay: null });
      const { store } = renderWithStore(<Step4Result />, {
        checkout: { transactionResult: 'DECLINED' },
      });
      await user.click(screen.getByRole('button', { name: /intentar nuevamente/i }));
      expect(store.getState().checkout.step).toBe(2);
    });

    it('"Volver al inicio" dispatches setStep(1)', async () => {
      const user = userEvent.setup({ delay: null });
      const { store } = renderWithStore(<Step4Result />, {
        checkout: { transactionResult: 'DECLINED' },
      });
      await user.click(screen.getByRole('button', { name: /volver al inicio/i }));
      expect(store.getState().checkout.step).toBe(1);
    });

    it('does NOT show the transaction ID box', () => {
      renderWithStore(<Step4Result />, {
        checkout: { transactionResult: 'DECLINED', transactionId: 'tx-abc-123' },
      });
      expect(screen.queryByText('tx-abc-123')).not.toBeInTheDocument();
    });
  });

  describe('ERROR result', () => {
    it('shows "Error en el pago" heading', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'ERROR' } });
      expect(screen.getByText('Error en el pago')).toBeInTheDocument();
    });

    it('shows error message', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: 'ERROR' } });
      expect(screen.getByText(/error al procesar tu pago/i)).toBeInTheDocument();
    });
  });

  describe('null result (initial)', () => {
    it('renders without crashing', () => {
      renderWithStore(<Step4Result />, { checkout: { transactionResult: null } });
      // Shows declined state as fallback (isApproved is false)
      expect(screen.getByRole('button', { name: /intentar nuevamente/i })).toBeInTheDocument();
    });
  });
});
