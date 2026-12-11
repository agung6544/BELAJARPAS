import { describe, expect, it } from 'vitest'
import {
  calculateResult,
  categories,
  getTipsForCategories,
  isValidEmail,
  questions,
  validateStudent,
  validateStudentFields,
} from './data.js'

describe('quiz data and scoring', () => {
  it('contains eight questions with one choice per learning category', () => {
    expect(questions).toHaveLength(8)
    questions.forEach(({ options }) => {
      expect(options).toHaveLength(3)
      expect(options.map(({ category }) => category).sort()).toEqual([
        'auditory',
        'kinesthetic',
        'visual',
      ])
    })
  })

  it('scores each answer and returns a single leading category', () => {
    const result = calculateResult([
      'visual', 'visual', 'auditory', 'visual', 'kinesthetic', 'visual', 'auditory', 'kinesthetic',
    ])

    expect(result.scores).toEqual({ visual: 4, auditory: 2, kinesthetic: 2 })
    expect(result.categories).toEqual(['visual'])
    expect(result.isTie).toBe(false)
  })

  it('reports all categories sharing the highest score', () => {
    const result = calculateResult([
      'visual', 'auditory', 'kinesthetic', 'visual', 'auditory', 'kinesthetic', 'visual', 'auditory',
    ])

    expect(result.categories).toEqual(['visual', 'auditory'])
    expect(result.isTie).toBe(true)
  })

  it('includes all three categories when their scores are tied', () => {
    const result = calculateResult([
      'visual', 'auditory', 'kinesthetic',
      'visual', 'auditory', 'kinesthetic',
      'visual', 'auditory', 'kinesthetic',
    ])

    expect(result.categories).toEqual(['visual', 'auditory', 'kinesthetic'])
    expect(result.isTie).toBe(true)
  })

  it('returns balanced tips for single, two-way tie, and three-way tie results', () => {
    const singleTips = getTipsForCategories(['auditory'])
    expect(singleTips).toEqual(categories.auditory.tips)

    const twoWayTips = getTipsForCategories(['auditory', 'kinesthetic'])
    expect(twoWayTips).toHaveLength(6)
    expect(twoWayTips.filter((tip) => categories.auditory.tips.includes(tip))).toHaveLength(3)
    expect(twoWayTips.filter((tip) => categories.kinesthetic.tips.includes(tip))).toHaveLength(3)

    const threeWayTips = getTipsForCategories(['visual', 'auditory', 'kinesthetic'])
    expect(threeWayTips).toHaveLength(6)
    expect(threeWayTips.filter((tip) => categories.visual.tips.includes(tip))).toHaveLength(2)
    expect(threeWayTips.filter((tip) => categories.auditory.tips.includes(tip))).toHaveLength(2)
    expect(threeWayTips.filter((tip) => categories.kinesthetic.tips.includes(tip))).toHaveLength(2)

    expect(getTipsForCategories([])).toEqual([])
  })
})

describe('student form validation', () => {
  it('requires a name and a valid email address', () => {
    expect(validateStudent('  ', 'student@example.com')).toMatch(/Nama/)
    expect(validateStudent('Alya', '  ')).toMatch(/Email/)
    expect(validateStudent('Alya', 'alamat-salah')).toMatch(/format yang valid/)
    expect(validateStudent('Alya Putri', 'alya@example.com')).toBe('')
  })

  it('rejects malformed emails and accepts valid emails', () => {
    expect(isValidEmail('alya@domain')).toBe(false)
    expect(isValidEmail('alya@domain..com')).toBe(false)
    expect(isValidEmail('alya@.com')).toBe(false)
    expect(isValidEmail('.alya@example.com')).toBe(false)
    expect(isValidEmail('alya.@example.com')).toBe(false)
    expect(isValidEmail('alya@example.c')).toBe(false)
    expect(isValidEmail('alya.putri+1@sub.kampus.ac.id')).toBe(true)
  })

  it('returns per-field validation errors when both fields are invalid', () => {
    const errors = validateStudentFields('   ', 'salah')
    expect(errors.name).toMatch(/Nama/)
    expect(errors.email).toMatch(/format yang valid/)
  })
})