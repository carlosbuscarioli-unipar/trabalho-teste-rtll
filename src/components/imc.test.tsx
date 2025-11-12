import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';

import IMC from './imc';

describe('IMC component', () => {
  it('renders inputs and button', () => {
    render(<IMC />);

    expect(screen.getByText('Calculadora de IMC')).toBeInTheDocument();
    expect(screen.getByLabelText('Peso (kg):')).toBeInTheDocument();
    expect(screen.getByLabelText('Altura (m):')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /calcular imc/i })).toBeInTheDocument();
  });

  it('shows "Abaixo do peso" for IMC < 18.5 and formats to two decimals', async () => {
    const user = userEvent.setup();
    render(<IMC />);

    const pesoInput = screen.getByLabelText('Peso (kg):');
    const alturaInput = screen.getByLabelText('Altura (m):');
    const calcButton = screen.getByRole('button', { name: /calcular imc/i });

    await user.clear(pesoInput);
    await user.type(pesoInput, '50');
    await user.clear(alturaInput);
    await user.type(alturaInput, '1.75');
    await user.click(calcButton);

    expect(screen.getByText('Seu IMC é 16.33 - Abaixo do peso')).toBeInTheDocument();
  });

  it('classifies Peso normal, Sobrepeso and Obesidade categories correctly', async () => {
    const user = userEvent.setup();

    const testCases = [
      { peso: '60', altura: '1.70', expected: 'Seu IMC é 20.76 - Peso normal' },
      { peso: '75', altura: '1.70', expected: 'Seu IMC é 25.95 - Sobrepeso' },
      { peso: '85', altura: '1.70', expected: 'Seu IMC é 29.41 - Sobrepeso' },
      { peso: '90', altura: '1.70', expected: 'Seu IMC é 31.14 - Obesidade grau I' },
      { peso: '100', altura: '1.70', expected: 'Seu IMC é 34.60 - Obesidade grau I' },
      { peso: '105', altura: '1.70', expected: 'Seu IMC é 36.33 - Obesidade grau II' },
    ];

    for (const testCase of testCases) {
      const { unmount } = render(<IMC />);

      const pesoInput = screen.getByLabelText('Peso (kg):');
      const alturaInput = screen.getByLabelText('Altura (m):');
      const calcButton = screen.getByRole('button', { name: /calcular imc/i });

      await user.clear(pesoInput);
      await user.type(pesoInput, testCase.peso);
      await user.clear(alturaInput);
      await user.type(alturaInput, testCase.altura);
      await user.click(calcButton);

      expect(screen.getByText(testCase.expected)).toBeInTheDocument();

      unmount();
    }
  });

  it('shows Obesidade grau III for very high IMC', async () => {
    const user = userEvent.setup();
    render(<IMC />);

    const pesoInput = screen.getByLabelText('Peso (kg):');
    const alturaInput = screen.getByLabelText('Altura (m):');
    const calcButton = screen.getByRole('button', { name: /calcular imc/i });

    await user.clear(pesoInput);
    await user.type(pesoInput, '120');
    await user.clear(alturaInput);
    await user.type(alturaInput, '1.70');
    await user.click(calcButton);

    expect(screen.getByText('Seu IMC é 41.52 - Obesidade grau III')).toBeInTheDocument();
  });

  it('shows error when peso is non-positive', async () => {
    const user = userEvent.setup();
    render(<IMC />);

    const pesoInput = screen.getByLabelText('Peso (kg):');
    const alturaInput = screen.getByLabelText('Altura (m):');
    const calcButton = screen.getByRole('button', { name: /calcular imc/i });

    await user.clear(pesoInput);
    await user.type(pesoInput, '0');
    await user.clear(alturaInput);
    await user.type(alturaInput, '1.75');
    await user.click(calcButton);

    expect(screen.getByText('O peso deve ser um valor positivo')).toBeInTheDocument();
    expect(screen.queryByText(/Seu IMC é/)).not.toBeInTheDocument();
  });

  it('shows error when altura is non-positive', async () => {
    const user = userEvent.setup();
    render(<IMC />);

    const pesoInput = screen.getByLabelText('Peso (kg):');
    const alturaInput = screen.getByLabelText('Altura (m):');
    const calcButton = screen.getByRole('button', { name: /calcular imc/i });

    await user.clear(pesoInput);
    await user.type(pesoInput, '70');
    await user.clear(alturaInput);
    await user.type(alturaInput, '-1.75');
    await user.click(calcButton);

    expect(screen.getByText('A altura deve ser um valor positivo')).toBeInTheDocument();
    expect(screen.queryByText(/Seu IMC é/)).not.toBeInTheDocument();
  });
});
