import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST() {
  try {
    console.log('Resetting database...');

    const client = await pool.connect();
    console.log('Database connected successfully');

    // Clear existing data
    await client.query('DELETE FROM user_responses');
    await client.query('DELETE FROM questions');
    console.log('Existing data cleared');

    // Reset sequences
    await client.query('ALTER SEQUENCE questions_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE user_responses_id_seq RESTART WITH 1');
    console.log('Sequences reset');

    // Insert exactly 3 questions with 3 options each (5-point rating scale)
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
    console.log('3 questions inserted successfully');

    // Verify count
    const questionCount = await client.query('SELECT COUNT(*) FROM questions');
    console.log('Final question count:', questionCount.rows[0].count);

    client.release();

    return NextResponse.json({
      success: true,
      message: 'Database reset successfully',
      questionCount: questionCount.rows[0].count
    });
  } catch (error) {
    console.error('Database reset error:', error);
    return NextResponse.json({
      success: false,
      error: 'Database reset failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}