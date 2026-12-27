import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonArtwork } from '../src/pages/workspace/model/lessonArtwork.ts';

test('У каждой дисциплины ФАВТ своя иллюстрация', () => {
  assert.equal(lessonArtwork('Базы данных'), 'database');
  assert.equal(lessonArtwork('Компьютерные сети'), 'networks');
  assert.equal(lessonArtwork('Алгоритмы и структуры данных'), 'algorithms');
  assert.equal(lessonArtwork('Технологии программирования'), 'programming');
  assert.equal(lessonArtwork('Распределённые системы'), 'distributed');
  assert.equal(lessonArtwork('Анализ данных'), 'analytics');
});

test('Учитываются варианты написания и новые дисциплины', () => {
  assert.equal(lessonArtwork('РАСПРЕДЕЛЕННЫЕ СИСТЕМЫ'), 'distributed');
  assert.equal(lessonArtwork('Проектирование баз данных'), 'database');
  assert.equal(lessonArtwork('Основы компьютерных сетей'), 'networks');
  assert.equal(lessonArtwork('Новая дисциплина'), 'library');
});
