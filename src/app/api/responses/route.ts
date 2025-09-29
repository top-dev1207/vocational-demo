import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, questionId, answer } = await request.json();

    const client = await pool.connect();

    // Check if response already exists for this session and question
    const existingResponse = await client.query(
      'SELECT id FROM user_responses WHERE session_id = $1 AND question_id = $2',
      [sessionId, questionId]
    );

    if (existingResponse.rows.length > 0) {
      // Update existing response
      await client.query(
        'UPDATE user_responses SET answer_text = $1, updated_at = CURRENT_TIMESTAMP WHERE session_id = $2 AND question_id = $3',
        [answer, sessionId, questionId]
      );
    } else {
      // Insert new response
      await client.query(
        'INSERT INTO user_responses (session_id, question_id, answer_text) VALUES ($1, $2, $3)',
        [sessionId, questionId, answer]
      );
    }

    client.release();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving response:', error);
    return NextResponse.json({ error: 'Failed to save response' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    const result = await client.query(
      `SELECT ur.*, q.question_text, q.options
       FROM user_responses ur
       JOIN questions q ON ur.question_id = q.id
       WHERE ur.session_id = $1
       ORDER BY ur.question_id`,
      [sessionId]
    );
    client.release();

    return NextResponse.json({ responses: result.rows });
  } catch (error) {
    console.error('Error fetching responses:', error);
    return NextResponse.json({ error: 'Failed to fetch responses' }, { status: 500 });
  }
}