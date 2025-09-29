import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST() {
  try {
    console.log('Initializing database...');
    console.log('Environment variables:', {
      DB_HOST: process.env.DB_HOST,
      DB_NAME: process.env.DB_NAME,
      DB_USER: process.env.DB_USER,
      DB_PORT: process.env.DB_PORT,
      DB_SSL_MODE: process.env.DB_SSL_MODE
    });

    const client = await pool.connect();
    console.log('Database connected successfully');

    await client.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        question_text TEXT NOT NULL,
        question_type VARCHAR(50) NOT NULL,
        options JSONB
      )
    `);
    console.log('Questions table created/verified');

    await client.query(`
      CREATE TABLE IF NOT EXISTS user_responses (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(100) NOT NULL,
        question_id INTEGER REFERENCES questions(id),
        answer_text TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('User responses table created/verified');

    // Check if questions already exist
    const existingQuestions = await client.query('SELECT COUNT(*) FROM questions');
    console.log('Existing questions count:', existingQuestions.rows[0].count);

    if (existingQuestions.rows[0].count === '0') {
      await client.query(`
        INSERT INTO questions (question_text, question_type, options)
        VALUES
          ('¿Qué tipo de actividades prefieres realizar en tu tiempo libre?', 'rating',
           '[{"value": "realistic", "text": "Actividades prácticas como reparar, construir o trabajar al aire libre"},
             {"value": "investigative", "text": "Resolver problemas complejos, investigar o experimentar"},
             {"value": "artistic", "text": "Actividades creativas como dibujar, escribir o tocar música"}]'),

          ('¿En cuál de estas áreas te sientes más competente?', 'rating',
           '[{"value": "realistic", "text": "Habilidades técnicas y manuales"},
             {"value": "investigative", "text": "Análisis y pensamiento crítico"},
             {"value": "artistic", "text": "Creatividad e imaginación"}]'),

          ('¿Qué tipo de ambiente de trabajo prefieres?', 'rating',
           '[{"value": "realistic", "text": "Lugares donde pueda trabajar con herramientas y máquinas"},
             {"value": "investigative", "text": "Laboratorios o lugares donde pueda investigar"},
             {"value": "artistic", "text": "Espacios creativos y con libertad de expresión"}]')
      `);
      console.log('Questions inserted successfully');
    }

    client.release();

    return NextResponse.json({ success: true, message: 'Database initialized successfully' });
  } catch (error) {
    console.error('Database initialization error:', error);
    return NextResponse.json({
      success: false,
      error: 'Database initialization failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}