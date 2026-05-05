import express from 'express'
import Department from '../models/Department.js'
import Employee from '../models/Employee.js'

const router = express.Router()

// GET all departments
router.get('/', async (req, res) => {
  try {
    const departments = await Department.find()
    res.json(departments)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET one department with its employees (ONE-TO-MANY populated)
router.get('/:id/employees', async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id)
    const employees = await Employee.find({ departmentId: req.params.id })
    res.json({ department: dept, employees })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// CREATE department
router.post('/', async (req, res) => {
  try {
    const dept = await Department.create(req.body)
    res.status(201).json(dept)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// UPDATE department
router.put('/:id', async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(dept)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// DELETE department
router.delete('/:id', async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id)
    res.json({ message: 'Department deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
