import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    console.log('Fetching questions from database...');
    const client = await pool.connect();
    console.log('Connected to database for questions fetch');

    const result = await client.query('SELECT * FROM questions ORDER BY id');
    console.log('Questions fetched:', result.rows.length);

    client.release();

    return NextResponse.json({ questions: result.rows });
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json({
      error: 'Failed to fetch questions',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}