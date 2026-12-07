/**
 * Assistant.
 *
 * A thin chat over `POST /api/assistant`. Two details worth keeping:
 *
 *  - The history sent with each question is everything already on screen, not
 *    including the message being asked. Putting the new message in both places
 *    would show it to the engine twice.
 *  - The reply carries `provider`, `model` and `fallback`. When `fallback` is
 *    true the answer came from the built-in engine rather than the configured
 *    LLM, and the screen says so instead of passing it off as the remote model.
 */

import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Button,
  Card,
  ErrorState,
  Field,
  Input,
  Screen,
  Spinner,
} from '../components/ui';
import { useAsync } from '../hooks/useAsync';
import { assistantApi } from '../services/endpoints';
import type { AssistantMessage } from '../types';
import { colors, radius, styles, type } from '../theme';

interface ChatMessage extends AssistantMessage {
  id: number;
  provider?: string;
  model?: string | null;
  context_used?: string[];
  suggestions?: string[];
  fallback?: boolean;
  retryable?: boolean;
  error?: string | null;
  retry_after_seconds?: number | null;
}

/** Chat bubbles. The tail corner is flattened on the side the speaker sits. */
const bubble = StyleSheet.create({
  base: { maxWidth: '90%' },
  user: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accentSoft,
    borderBottomRightRadius: radius.sm,
    borderBottomLeftRadius: radius.lg,
  },
  assistant: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderBottomRightRadius: radius.lg,
    borderBottomLeftRadius: radius.sm,
  },
});

export default function AssistantScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [requestError, setRequestError] = useState<{
    message: string;
    question: string;
    history: ChatMessage[];
  } | null>(null);
  const nextKey = useRef(0);
  const busyRef = useRef(false);

  const config = useAsync(() => assistantApi.config(), []);

  const ask = useCallback(
    async (question: string, prior: ChatMessage[] = messages) => {
      const trimmed = question.trim();
      if (!trimmed || busyRef.current) return;

      const history: AssistantMessage[] = prior
        .slice(-10)
        .map(({ role, content }) => ({ role, content }));
      const userMessage: ChatMessage = {
        id: nextKey.current++,
        role: 'user',
        content: trimmed,
      };
      setMessages([...prior, userMessage]);
      setDraft('');
      busyRef.current = true;
      setBusy(true);
      setRequestError(null);

      try {
        const response = await assistantApi.ask({ message: trimmed, history });
        const assistantMessage: ChatMessage = {
          id: nextKey.current++,
          role: 'assistant',
          content: response.reply,
          provider: response.provider,
          model: response.model,
          context_used: response.context_used,
          suggestions: response.suggestions,
          fallback: response.fallback,
          retryable: response.retryable,
          error: response.error,
          retry_after_seconds: response.retry_after_seconds,
        };
        setMessages((current) => [...current, assistantMessage]);
      } catch (cause) {
        setRequestError({
          message: cause instanceof Error ? cause.message : 'The assistant could not answer.',
          question: trimmed,
          history: prior,
        });
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [messages],
  );

  const retryResponse = (assistantId: number) => {
    const replyIndex = messages.findIndex((message) => message.id === assistantId);
    const questionIndex = replyIndex - 1;
    if (replyIndex < 1 || messages[questionIndex]?.role !== 'user') return;

    const prior = messages.slice(0, questionIndex);
    void ask(messages[questionIndex].content, prior);
  };

  const visibleSuggestions =
    [...messages].reverse().find((message) => message.role === 'assistant')?.suggestions ??
    config.data?.suggestions ??
    [];

  return (
    <Screen>
      <Text style={type.title}>Assistant</Text>

      {config.initial ? <Spinner label="Loading assistant" /> : null}

      {config.error && !config.data ? (
        <ErrorState
          message={config.error.isOffline ? 'Cannot reach the API.' : config.error.message}
          onRetry={config.reload}
        />
      ) : null}

      {config.data ? <Text style={type.small}>{config.data.message}</Text> : null}

      {visibleSuggestions.length > 0 ? (
        <View style={[styles.row, styles.chipRow]}>
          {visibleSuggestions.slice(0, 6).map((suggestion) => (
            <Button
              key={suggestion}
              label={suggestion}
              variant="secondary"
              disabled={busy}
              onPress={() => { void ask(suggestion); }}
              style={styles.smallButton}
            />
          ))}
        </View>
      ) : null}

      {messages.map((message) => (
        <View
          key={message.id}
          style={[
            styles.card,
            bubble.base,
            message.role === 'user' ? bubble.user : bubble.assistant,
          ]}
        >
          <Text style={type.body}>{message.content}</Text>
          {message.role === 'assistant' ? (
            <>
              <Text style={[type.small, styles.meta]}>
                {message.fallback
                  ? `${message.provider ?? 'Assistant'} · built-in fallback${
                      message.error ? ` · ${message.error}` : ''
                    }`
                  : `${message.provider ?? 'Assistant'}${message.model ? ` · ${message.model}` : ''}`}
              </Text>
              {message.retry_after_seconds && message.retry_after_seconds > 0 ? (
                <Text style={[type.small, styles.meta]}>
                  Retry expected in about {message.retry_after_seconds} seconds
                </Text>
              ) : null}
              {message.context_used && message.context_used.length > 0 ? (
                <Text style={[type.small, styles.meta]}>Based on your financial summary</Text>
              ) : null}
              {message.retryable ? (
                <Button
                  label="Retry"
                  variant="secondary"
                  disabled={busy}
                  onPress={() => retryResponse(message.id)}
                  style={styles.smallButton}
                />
              ) : null}
            </>
          ) : null}
        </View>
      ))}

      {busy ? <Spinner label="Thinking" /> : null}

      {requestError ? (
        <ErrorState
          message={requestError.message}
          onRetry={() => { void ask(requestError.question, requestError.history); }}
        />
      ) : null}

      <Card>
        <Field label="Your question">
          <Input
            value={draft}
            onChangeText={setDraft}
            placeholder="How much did I spend on food this month?"
            multiline
            accessibilityLabel="Assistant question"
            onSubmitEditing={() => { void ask(draft); }}
          />
        </Field>
        <Button
          label="Ask"
          onPress={() => { void ask(draft); }}
          loading={busy}
          disabled={draft.trim() === '' || busy}
        />
      </Card>

      {messages.length > 0 ? (
        <Button
          label="Clear conversation"
          variant="secondary"
          onPress={() => {
            setMessages([]);
            setRequestError(null);
          }}
          disabled={busy}
        />
      ) : null}
    </Screen>
  );
}
