import { NextResponse } from 'next/server';

interface SubmitPayload extends Record<string, unknown> {
  submitType: 'event' | 'vtuber';
}

const isValidSubmitPayload = (value: unknown): value is SubmitPayload => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return record.submitType === 'event' || record.submitType === 'vtuber';
};

export async function POST(request: Request) {
  const gasUrl = (process.env.GAS_SUBMIT_URL || process.env.NEXT_PUBLIC_GAS_URL || '').trim();
  if (!gasUrl) {
    return NextResponse.json(
      { result: 'error', message: 'GAS URL is not configured' },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ result: 'error', message: 'Invalid JSON body' }, { status: 400 });
  }

  if (!isValidSubmitPayload(body)) {
    return NextResponse.json({ result: 'error', message: 'Invalid payload' }, { status: 400 });
  }

  try {
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow',
      cache: 'no-store',
    });

    const text = await response.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      console.error('[api/submit] Non-JSON response from GAS:', {
        status: response.status,
        preview: text.slice(0, 300),
      });
      return NextResponse.json(
        { result: 'error', message: 'Invalid response from GAS' },
        { status: 502 }
      );
    }

    return NextResponse.json(data, { status: response.ok ? 200 : response.status });
  } catch (error) {
    console.error('[api/submit] Failed to proxy request to GAS:', error);
    return NextResponse.json(
      { result: 'error', message: 'Failed to submit to GAS' },
      { status: 500 }
    );
  }
}
