import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text, TextInput } from 'react-native';

import { useAsync } from '../src/hooks/useAsync';
import { assistantApi } from '../src/services/endpoints';
import AssistantScreen from '../src/screens/AssistantScreen';
import type { AssistantResponse } from '../src/types';

jest.mock('../src/hooks/useAsync', () => ({ useAsync: jest.fn() }));
jest.mock('../src/services/endpoints', () => ({
  assistantApi: { config: jest.fn(), ask: jest.fn() },
}));

const config = {
  provider: 'gemini',
  model: 'gemini-flash',
  remote_configured: true,
  status: 'configured' as const,
  message: 'Remote model configured.',
  retry_after_seconds: null,
  retry_at: null,
  suggestions: ['How can I save more?'],
};

const response = (overrides: Partial<AssistantResponse> = {}): AssistantResponse => ({
  reply: 'Built-in reply',
  provider: 'builtin',
  model: null,
  context_used: [],
  suggestions: ['How can I save more?'],
  fallback: true,
  retryable: true,
  error: 'timeout',
  retry_after_seconds: null,
  ...overrides,
});

const mockUseAsync = jest.mocked(useAsync);
const mockAsk = jest.mocked(assistantApi.ask);
const renderedTrees: ReactTestRenderer.ReactTestRenderer[] = [];

function getButton(tree: ReactTestRenderer.ReactTestRenderer, label: string) {
  return tree.root.findAll((node) => node.props.accessibilityLabel === label)[0];
}

function getButtonWithText(tree: ReactTestRenderer.ReactTestRenderer, label: string) {
  return tree.root
    .findAll((node) => node.props.accessibilityRole === 'button')
    .find((button) => button.findAllByType(Text).some((node) => node.props.children === label));
}

async function renderScreen() {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<AssistantScreen />);
  });
  if (!tree) throw new Error('Assistant screen did not render.');
  renderedTrees.push(tree);
  return tree;
}

beforeEach(() => {
  mockUseAsync.mockReturnValue({
    data: config,
    error: null,
    loading: false,
    initial: false,
    reload: jest.fn(),
  });
  mockAsk.mockReset();
});

afterEach(() => {
  for (const tree of renderedTrees.splice(0)) {
    ReactTestRenderer.act(() => tree.unmount());
  }
});

it('retries a retryable built-in reply without asking the user to retype', async () => {
  mockAsk
    .mockResolvedValueOnce(response())
    .mockResolvedValueOnce(
      response({
        reply: 'Gemini follow-up answer',
        provider: 'gemini',
        model: 'gemini-flash',
        fallback: false,
        retryable: false,
        error: null,
      }),
    );
  const tree = await renderScreen();
  const input = tree.root.findByType(TextInput);

  await ReactTestRenderer.act(async () => {
    input.props.onChangeText('Explain the second suggestion');
  });
  await ReactTestRenderer.act(async () => {
    getButton(tree, 'Ask')?.props.onPress();
  });

  expect(mockAsk.mock.calls[0][0].message).toBe('Explain the second suggestion');
  expect(tree.root.findAllByType(Text).some((node) => node.props.children === 'Built-in reply')).toBe(
    true,
  );
  expect(getButton(tree, 'Retry')).toBeDefined();

  await ReactTestRenderer.act(async () => {
    getButton(tree, 'Retry')?.props.onPress();
  });

  expect(mockAsk).toHaveBeenCalledTimes(2);
  expect(mockAsk.mock.calls[1][0].message).toBe('Explain the second suggestion');
  expect(tree.root.findAllByType(Text).some((node) => node.props.children === 'Gemini follow-up answer')).toBe(
    true,
  );

});

it('offers a retry after a request error without duplicating the failed question', async () => {
  mockAsk
    .mockRejectedValueOnce(new Error('Cannot reach the assistant'))
    .mockResolvedValueOnce(
      response({
        reply: 'Recovered answer',
        provider: 'gemini',
        model: 'gemini-flash',
        fallback: false,
        retryable: false,
        error: null,
      }),
    );
  const tree = await renderScreen();

  await ReactTestRenderer.act(async () => {
    tree.root.findByType(TextInput).props.onChangeText('Explain compound interest');
  });
  await ReactTestRenderer.act(async () => {
    getButton(tree, 'Ask')?.props.onPress();
  });

  expect(
    tree.root.findAllByType(Text).some((node) => node.props.children === 'Cannot reach the assistant'),
  ).toBe(true);
  await ReactTestRenderer.act(async () => {
    getButtonWithText(tree, 'Try again')?.props.onPress();
  });

  expect(mockAsk).toHaveBeenCalledTimes(2);
  expect(mockAsk.mock.calls[0][0].message).toBe('Explain compound interest');
  expect(mockAsk.mock.calls[1][0].message).toBe('Explain compound interest');
  expect(mockAsk.mock.calls[1][0].history).toEqual([]);
  expect(tree.root.findAllByType(Text).some((node) => node.props.children === 'Recovered answer')).toBe(
    true,
  );
});
