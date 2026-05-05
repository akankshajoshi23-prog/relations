import express from 'express'
import Employee from '../models/Employee.js'

const router = express.Router()

// GET all employees with department and projects populated
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('departmentId', 'name location')   // ONE-TO-MANY: populate dept
      .populate('projectIds', 'name status')        // MANY-TO-MANY: populate projects
    res.json(employees)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET one employee fully populated
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('departmentId', 'name location')
      .populate('projectIds', 'name status')
    if (!employee) return res.status(404).json({ error: 'Employee not found' })
    res.json(employee)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// CREATE employee
router.post('/', async (req, res) => {
  try {
    const employee = await Employee.create(req.body)
    const populated = await employee.populate('departmentId', 'name location')
    res.status(201).json(populated)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// UPDATE employee
router.put('/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('departmentId', 'name location')
      .populate('projectIds', 'name status')
    res.json(employee)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// DELETE employee
router.delete('/:id', async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id)
    res.json({ message: 'Employee deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ASSIGN project to employee (MANY-TO-MANY: add projectId to array)
router.post('/:id/assign-project', async (req, res) => {
  try {
    const { projectId } = req.body
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { projectIds: projectId } },  // $addToSet prevents duplicates
      { new: true }
    ).populate('departmentId', 'name location').populate('projectIds', 'name status')
    res.json(employee)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// REMOVE project from employee (MANY-TO-MANY: remove projectId from array)
router.post('/:id/remove-project', async (req, res) => {
  try {
    const { projectId } = req.body
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $pull: { projectIds: projectId } },  // $pull removes from array
      { new: true }
    ).populate('departmentId', 'name location').populate('projectIds', 'name status')
    res.json(employee)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

export default router
